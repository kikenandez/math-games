'use strict';
// C5. Mobile performance under a throttled phone profile (the one Lighthouse simulates).
//   node test/craft/perf.js [page]      default: index.html
const zlib = require('zlib');
const fs = require('fs');
const path = require('path');
const lib = require('./lib');
const median = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];

async function run(browser, url, lang, opts) {
  const o = opts || {};
  const { page, context, requests } = await lib.open(browser, 'about:blank', { width: 360, height: 640, scale: 2, lang, noLangParam: true, settle: 0, storage: o.storage,
    before: async (pg, ctx) => {
      const cdp = await ctx.newCDPSession(pg);
      await cdp.send('Network.enable');
      await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      if (o.slowFonts) await ctx.route(lib.FONT_HOSTS, async (r) => { await new Promise((res) => setTimeout(res, 3000)); r.continue().catch(() => {}); });
      await pg.addInitScript(() => {
        window.__craft = { cls: 0, lcp: 0, tbt: 0, btn: [] };
        new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__craft.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
        new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__craft.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
        new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__craft.tbt += Math.max(0, e.duration - 50); }).observe({ type: 'longtask', buffered: true });
        const tick = () => { const b = document.querySelector('[data-primary]'); if (b && performance.getEntriesByName('first-contentful-paint').length) window.__craft.btn.push(b.getBoundingClientRect().top); requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
      });
    } });
  await page.goto(url + '?lang=' + lang, { waitUntil: 'load' });
  await page.waitForTimeout(3000);
  const m = await page.evaluate(() => { const fcp = performance.getEntriesByName('first-contentful-paint')[0]; const c = window.__craft; return { fcp: fcp ? fcp.startTime : -1, lcp: c.lcp, cls: c.cls, tbt: c.tbt, btnMove: c.btn.length ? Math.max(...c.btn) - Math.min(...c.btn) : -1 }; });
  await context.close();
  m.requests = requests;
  return m;
}

(async () => {
  const rep = lib.reporter('C5');
  const pg = lib.pagesFromArgs(['index.html'])[0];
  const srv = await lib.serve(); const browser = await lib.launch();
  const worst = { fcp: 0, lcp: 0, cls: 0, tbt: 0, move: 0 }; let noButton = false; let reqs = [];
  const cases = lib.LANGS.map((l) => ({ lang: l })).concat([{ lang: 'fr', storage: { 'mathArcade.lastPlayed.mathsnake': '2026-01-10T10:00:00.000Z', mathsnake_best: '120' } }]);
  for (const c of cases) {
    const runs = []; for (let i = 0; i < 5; i += 1) runs.push(await run(browser, srv.url + pg, c.lang, c));
    reqs = runs[0].requests;
    worst.fcp = Math.max(worst.fcp, median(runs.map((r) => r.fcp))); worst.lcp = Math.max(worst.lcp, median(runs.map((r) => r.lcp)));
    worst.cls = Math.max(worst.cls, median(runs.map((r) => r.cls))); worst.tbt = Math.max(worst.tbt, median(runs.map((r) => r.tbt)));
    worst.move = Math.max(worst.move, median(runs.map((r) => r.btnMove))); if (runs.some((r) => r.btnMove < 0)) noButton = true;
  }
  rep.line(pg + ' first contentful paint, cold, median of 5, slowest of fr en es and a return visit', worst.fcp > 0 && worst.fcp <= 1800, Math.round(worst.fcp) + ' ms');
  rep.line(pg + ' largest contentful paint', worst.lcp <= 2500, Math.round(worst.lcp) + ' ms');
  rep.line(pg + ' layout shift', worst.cls <= 0.05, worst.cls.toFixed(3));
  rep.line(pg + ' total blocking time', worst.tbt <= 200, Math.round(worst.tbt) + ' ms');
  const html = fs.readFileSync(path.join(lib.ROOT, pg), 'utf8');
  rep.line(pg + ' gold button in the served HTML', /data-primary/.test(html), /data-primary/.test(html) ? 'yes' : 'no');
  rep.line(pg + ' gold button moves between first paint and 3 s', !noButton && worst.move <= 1, noButton ? 'no button' : worst.move.toFixed(1) + ' px');
  const slow = await run(browser, srv.url + pg, 'fr', { slowFonts: true });
  rep.line(pg + ' first contentful paint with fonts delayed 3 s', slow.fcp > 0 && slow.fcp <= 1800, Math.round(slow.fcp) + ' ms');
  const own = Array.from(new Set(reqs.filter((u) => u.startsWith(srv.url)).map((u) => u.slice(srv.url.length).split('?')[0] || 'index.html')));
  const bytes = own.reduce((n, f) => { const p = path.join(lib.ROOT, f); return n + (fs.existsSync(p) && fs.statSync(p).isFile() ? zlib.gzipSync(fs.readFileSync(p)).length : 0); }, 0);
  rep.line(pg + ' transfer without fonts, gzip', bytes <= 70000, (bytes / 1000).toFixed(1) + ' kB in ' + own.length + ' files');
  const fontFiles = reqs.filter((u) => /fonts\.gstatic\.com/.test(u)).length;
  rep.line(pg + ' font files requested', fontFiles <= 3, fontFiles);
  rep.note('the reference game line (Tape-lettre, button clickable within 2.5 s) is added with T12');
  await browser.close(); await srv.close(); rep.end();
})().catch((e) => { console.error(e); process.exit(1); });
