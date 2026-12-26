'use strict';
// C2. Contrast of every text node against the first opaque background behind it (WCAG 2).
//   node test/craft/contrast.js [page ...]      default: index.html
const lib = require('./lib');

function collect() {
  const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[, /]+/).map(Number); return { rgb: p.slice(0, 3), a: p.length > 3 ? p[3] : 1 }; };
  const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden'; };
  const items = []; let alpha = 0; let onImage = 0; let red = 0; const redEx = [];
  const hue = (rgb) => { const [r, g, b] = rgb.map((v) => v / 255); const mx = Math.max(r, g, b); const mn = Math.min(r, g, b); const d = mx - mn; if (!d) return { h: 0, s: 0 }; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360; const l = (mx + mn) / 2; return { h, s: d / (1 - Math.abs(2 * l - 1)) }; };
  const isRed = (rgb) => { const x = hue(rgb); return (x.h >= 330 || x.h <= 20) && x.s > 0.4; };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walker.nextNode())) {
    if (!n.textContent.trim()) continue;
    const el = n.parentElement;
    if (!el || el.closest('svg, script, style, noscript, [hidden]') || !vis(el)) continue;
    const s = getComputedStyle(el); const fg = parse(s.color);
    let opaque = 1; let bg = null; let image = false;
    for (let p = el; p; p = p.parentElement) {
      const ps = getComputedStyle(p);
      if (parseFloat(ps.opacity) < 1) opaque = 0;
      if (ps.backgroundImage && ps.backgroundImage !== 'none' && !bg) image = true;
      const b = parse(ps.backgroundColor);
      if (b && b.a >= 0.99 && !bg) bg = b.rgb;
    }
    if (!bg) bg = [255, 255, 255];
    if (fg.a < 0.99 || !opaque) alpha += 1;
    if (image) onImage += 1;
    items.push({ fg: fg.rgb, bg, fine: !!el.closest('.fine'), text: n.textContent.trim().slice(0, 24), color: s.color });
  }
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('svg') || !vis(el)) continue;
    const s = getComputedStyle(el);
    for (const c of [s.color, s.backgroundColor, s.borderTopColor]) { const p = parse(c); if (p && p.a > 0.5 && isRed(p.rgb)) { red += 1; if (redEx.length < 3) redEx.push(el.className + ' ' + c); break; } }
  }
  return { items, alpha, onImage, red, redEx };
}

(async () => {
  const rep = lib.reporter('C2');
  const pages = lib.pagesFromArgs(['index.html']);
  const srv = await lib.serve(); const browser = await lib.launch();
  for (const pg of pages) {
    let low = 0; let nodes = 0; let alpha = 0; let onImage = 0; let red = 0; let worst = 99; const ex = [];
    for (const [w, h] of [[390, 844], [1440, 900]]) for (const lang of lib.LANGS) {
      const { page, context } = await lib.open(browser, srv.url + pg, { width: w, height: h, lang });
      const d = await page.evaluate(collect); await context.close();
      alpha += d.alpha; onImage += d.onImage; red += d.red;
      for (const it of d.items) {
        nodes += 1; const r = lib.contrast(it.fg, it.bg); worst = Math.min(worst, r);
        if (r < (it.fine ? 4.5 : 7)) { low += 1; if (ex.length < 5) ex.push(it.text + ' ' + r.toFixed(1)); }
      }
      d.redEx.forEach((e) => ex.length < 8 && ex.push('red: ' + e));
    }
    rep.line(pg + ' text under 7:1 (4.5:1 for .fine)', low === 0, low + ' of ' + nodes + ' text nodes, lowest ' + worst.toFixed(1) + ':1');
    rep.line(pg + ' text with alpha or under opacity', alpha === 0, alpha);
    rep.line(pg + ' text over a gradient or image', onImage === 0, onImage);
    rep.line(pg + ' red or pink in chrome outside the scenes', red === 0, red);
    const { page, context } = await lib.open(browser, srv.url + pg, { width: 390, height: 844, lang: 'fr', contrast: 'more' });
    const d = await page.evaluate(collect); await context.close();
    const soft = d.items.filter((it) => it.color === 'rgb(58, 65, 96)').length;
    rep.line(pg + ' prefers-contrast more: text in #3a4160', soft === 0, soft);
    ex.forEach((e) => rep.note(e));
  }
  rep.note('outlines, icons and focus rings are sampled by focus.js (rings) and on the specimen from T4');
  await browser.close(); await srv.close(); rep.end();
})().catch((e) => { console.error(e); process.exit(1); });
