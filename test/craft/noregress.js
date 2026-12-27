'use strict';
// C8. Nothing else changed: pages rendered from the working tree are compared, pixel by pixel, with the same
// pages rendered from a base commit checked out in a temporary worktree.
//   node test/craft/noregress.js [--base=<ref>] [--skip=<page>,<page>] [--out=<dir>] [page ...]
// Default base: the merge base with origin/main. Pages named in --skip are the ones the task changes on purpose.
// Renders are made deterministic: a fixed clock, a seeded Math.random, reduced motion.
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const lib = require('./lib');

// A virtual clock the page cannot escape: frames and timers only advance when the check steps them, and
// Math.random is seeded, so two renders of the same files are the same picture.
const VIRTUAL_CLOCK = () => {
  let seed = 12345; Math.random = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  let now = 1000; const epoch = Date.UTC(2026, 0, 15, 10, 0, 0);
  let frames = []; let timers = []; let id = 1;
  const RealDate = Date;
  performance.now = () => now;
  Date.now = () => epoch + now;
  window.Date = class extends RealDate { constructor(...a) { if (a.length) super(...a); else super(epoch + now); } static now() { return epoch + now; } };
  window.requestAnimationFrame = (cb) => { frames.push({ id: id, cb }); return id++; };
  window.cancelAnimationFrame = (n) => { frames = frames.filter((f) => f.id !== n); };
  window.setTimeout = (cb, ms, ...a) => { timers.push({ id: id, at: now + (ms || 0), cb, a }); return id++; };
  window.setInterval = (cb, ms, ...a) => { timers.push({ id: id, at: now + (ms || 0), every: Math.max(1, ms || 0), cb, a }); return id++; };
  window.clearTimeout = window.clearInterval = (n) => { timers = timers.filter((t) => t.id !== n); };
  window.__craftStep = (count) => {
    for (let i = 0; i < count; i += 1) {
      now += 1000 / 60;
      const due = timers.filter((t) => t.at <= now).sort((x, y) => x.at - y.at);
      for (const t of due) {
        if (t.every) t.at += t.every; else timers = timers.filter((x) => x !== t);
        try { typeof t.cb === 'function' && t.cb(...t.a); } catch (e) { /* the page's own error */ }
      }
      const batch = frames; frames = [];
      for (const f of batch) { try { f.cb(now); } catch (e) { /* the page's own error */ } }
    }
  };
};

const WIDTHS = [[390, 844], [1440, 900]];
const THRESHOLD = 0.0005; // 0.05% of the pixels of a page

function arg(name) { const a = process.argv.find((x) => x.startsWith('--' + name + '=')); return a ? a.split('=')[1] : null; }

async function render(browser, base, page, lang, size) {
  const { page: p, context } = await lib.open(browser, base + page, {
    width: size[0], height: size[1], lang, reducedMotion: true, settle: 0,
    before: async (pg) => { await pg.addInitScript(VIRTUAL_CLOCK); },
  });
  // Animations frozen at their end: zero duration, one iteration, so a fill-forwards end state still applies.
  await p.addStyleTag({ content: '*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;animation-iteration-count:1!important;transition-duration:0s!important;transition-delay:0s!important}' });
  // Two passes with a real pause between them: a page may wait on a promise (fonts, a fetch) before it draws.
  await p.evaluate(() => window.__craftStep(60));
  await p.waitForTimeout(250);
  await p.evaluate(() => window.__craftStep(60));
  // CSS animations and transitions run on the browser's own clock: bring each to its end state.
  await p.evaluate(() => { for (const a of document.getAnimations()) { try { a.finish(); } catch (e) { a.cancel(); } } });
  await p.waitForTimeout(100);
  const shot = await p.screenshot({ fullPage: !/-html5\//.test(page), animations: 'disabled', caret: 'hide' });
  await context.close();
  return shot;
}

async function diff(helper, a, b) {
  if (a.equals(b)) return 0;
  return helper.evaluate(async ([x, y]) => {
    const load = (d) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = 'data:image/png;base64,' + d; });
    const [ia, ib] = await Promise.all([load(x), load(y)]);
    const w = Math.max(ia.width, ib.width); const h = Math.max(ia.height, ib.height);
    const px = (img) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(img, 0, 0); return g.getImageData(0, 0, w, h).data; };
    const da = px(ia); const db = px(ib); let n = 0;
    for (let i = 0; i < da.length; i += 4) if (da[i] !== db[i] || da[i + 1] !== db[i + 1] || da[i + 2] !== db[i + 2]) n += 1;
    return n / (w * h);
  }, [a.toString('base64'), b.toString('base64')]);
}

(async () => {
  const rep = lib.reporter('C8');
  const baseRef = arg('base') || execFileSync('git', ['merge-base', 'HEAD', 'origin/main'], { cwd: lib.ROOT }).toString().trim();
  const out = arg('out'); // --out=<dir> keeps both pictures of every render that differs
  const skip = (arg('skip') || '').split(',').filter(Boolean);
  const pages = lib.pagesFromArgs(lib.PAGES).filter((p) => !skip.includes(p));
  const tree = fs.mkdtempSync(path.join(os.tmpdir(), 'craft-base-'));
  execFileSync('git', ['worktree', 'add', '--detach', tree, baseRef], { cwd: lib.ROOT, stdio: 'ignore' });
  const now = await lib.serve(lib.ROOT); const then = await lib.serve(tree);
  const browser = await lib.launch();
  const helper = await (await browser.newContext()).newPage();
  const jobs = [];
  for (const page of pages) for (const lang of lib.LANGS) for (const size of WIDTHS) jobs.push({ page, lang, size });
  let worst = 0; let bad = 0; let done = 0; let retried = 0;
  async function worker() {
    while (jobs.length) {
      const j = jobs.shift();
      // A page whose own script races its fonts or its first frame can render differently once in a while.
      // A real change differs every time, so a differing pair is rendered again, up to four attempts.
      let a; let b; let d = 1;
      for (let attempt = 0; attempt < 4 && d > THRESHOLD; attempt += 1) {
        [a, b] = await Promise.all([render(browser, then.url, j.page, j.lang, j.size), render(browser, now.url, j.page, j.lang, j.size)]);
        d = Math.min(d, await diff(helper, a, b));
        if (attempt) retried += 1;
      }
      done += 1; worst = Math.max(worst, d);
      if (d > THRESHOLD && out) { const n = path.join(out, (j.page + '-' + j.lang + '-' + j.size[0]).replace(/[\/.]/g, '_')); fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(n + '-base.png', a); fs.writeFileSync(n + '-now.png', b); }
      if (d > THRESHOLD) { bad += 1; rep.line(j.page + ' ' + j.lang + ' ' + j.size[0], false, (d * 100).toFixed(3) + '% of pixels differ'); }
    }
  }
  try { await Promise.all([worker(), worker(), worker()]); } finally {
    await browser.close(); await now.close(); await then.close();
    execFileSync('git', ['worktree', 'remove', '--force', tree], { cwd: lib.ROOT, stdio: 'ignore' });
  }
  rep.line('renders within 0.05% of base ' + baseRef.slice(0, 7), bad === 0, (done - bad) + ' of ' + done + ', worst ' + (worst * 100).toFixed(3) + '%, renders repeated ' + retried);
  rep.end();
})().catch((e) => { console.error(e); process.exit(1); });
