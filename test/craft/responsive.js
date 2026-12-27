'use strict';
// C1 (responsive behaviour) and C11 (touch targets).
//   node test/craft/responsive.js [page ...]      default: index.html
// The selectors are the contract of test/craft/README.md. A page that does not carry them fails those lines.
const lib = require('./lib');
const COLUMNS = { 360: 2, 390: 2, 600: 3, 768: 3, 1024: 4, 1280: 6, 1440: 6 };

function measure() {
  const vw = window.innerWidth; const vh = window.innerHeight;
  const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const out = { overflow: document.documentElement.scrollWidth - vw, vw, vh };
  // text outside its box: an element with its own text whose content is wider than its box
  let outside = 0; const outsideEx = [];
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('svg') || !vis(el)) continue;
    const own = Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim());
    if (!own) continue;
    const r = el.getBoundingClientRect();
    if (el.scrollWidth > el.clientWidth + 1 || r.right > vw + 1 || r.left < -1) { outside += 1; if (outsideEx.length < 3) outsideEx.push(el.textContent.trim().slice(0, 30)); }
  }
  out.outside = outside; out.outsideEx = outsideEx;
  const grid = document.querySelector('.tiles');
  if (grid) {
    const tiles = Array.from(grid.querySelectorAll('.tile')).filter(vis);
    out.columns = new Set(tiles.map((t) => Math.round(t.getBoundingClientRect().left))).size;
    const top = Math.min.apply(null, tiles.map((t) => t.getBoundingClientRect().top));
    out.firstRowBottom = Math.max.apply(null, tiles.filter((t) => Math.abs(t.getBoundingClientRect().top - top) < 4).map((t) => t.getBoundingClientRect().bottom));
  }
  const h1 = document.querySelector('h1');
  if (h1 && vis(h1)) out.h1Lines = Math.round(h1.getBoundingClientRect().height / parseFloat(getComputedStyle(h1).lineHeight));
  const btn = Array.from(document.querySelectorAll('[data-primary]')).filter(vis)[0];
  if (btn) {
    const r = btn.getBoundingClientRect(); out.btn = { top: r.top, bottom: r.bottom };
    const hit = document.elementFromPoint(r.left + r.width / 2, Math.min(vh - 1, r.top + r.height / 2));
    out.btnOnTop = !!hit && (hit === btn || btn.contains(hit));
  }
  const name = document.querySelector('.featured .fname'); if (name) out.fnameBottom = name.getBoundingClientRect().bottom;
  const pic = document.querySelector('.featured .pic'); if (pic) out.picBottom = pic.getBoundingClientRect().bottom;
  // pressable things: overlaps and sizes
  const press = Array.from(document.querySelectorAll('a[href], button, input:not([type=hidden]), [role=button]')).filter(vis);
  let overlaps = 0; let small = 0; const smallEx = [];
  for (let i = 0; i < press.length; i += 1) {
    const a = press[i].getBoundingClientRect();
    const inChooser = press[i].closest('[role=radiogroup]');
    const w = inChooser ? inChooser.getBoundingClientRect().width : a.width;
    if (a.height < 47.5 || w < 47.5) { small += 1; if (smallEx.length < 3) smallEx.push((press[i].textContent || press[i].id).trim().slice(0, 20) + ' ' + Math.round(a.width) + 'x' + Math.round(a.height)); }
    for (let j = i + 1; j < press.length; j += 1) {
      if (press[i].contains(press[j]) || press[j].contains(press[i])) continue;
      const b = press[j].getBoundingClientRect();
      if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) overlaps += 1;
    }
  }
  out.overlaps = overlaps; out.small = small; out.smallEx = smallEx;
  return out;
}

(async () => {
  const rep = lib.reporter('C1');
  const pages = lib.pagesFromArgs(['index.html']);
  const srv = await lib.serve(); const browser = await lib.launch();
  for (const pg of pages) {
    const acc = { overflow: 0, outside: 0, outsideFallback: 0, columns: [], h1: 0, btnIn: 0, btnTop: 0, overlaps: 0, small: 0, runs: 0, ex: [] };
    let row1024 = null; let row1280 = null; let btn360 = [];
    for (const [w, h] of lib.SIZES) for (const lang of lib.LANGS) for (const fonts of [true, false]) {
      // 1024x768 is a tablet on its side: touch, so the tiles that need a computer are last in their shelf.
      const { page, context } = await lib.open(browser, srv.url + pg, { width: w, height: h, lang, fonts, touch: w <= 1024 });
      const m = await page.evaluate(measure); await context.close();
      acc.runs += 1; acc.overflow = Math.max(acc.overflow, m.overflow);
      if (fonts) { acc.outside += m.outside; if (m.outside) acc.ex.push(w + ' ' + lang + ': ' + m.outsideEx.join(' | ')); } else acc.outsideFallback += m.outside;
      if (fonts && lang === 'fr') acc.columns.push(m.columns === undefined ? '-' : m.columns);
      if (fonts && m.h1Lines) acc.h1 = Math.max(acc.h1, m.h1Lines);
      if (m.btn && m.btn.bottom <= h) acc.btnIn += 1;
      if (m.btnOnTop) acc.btnTop += 1;
      acc.overlaps += m.overlaps;
      if ((w === 360 || w === 768) && fonts) { acc.small += m.small; if (m.small) acc.ex.push('small at ' + w + ' ' + lang + ': ' + m.smallEx.join(' | ')); }
      if (w === 360 && m.btn) btn360.push(Math.round(m.btn.bottom));
      if (w === 1024 && fonts && lang === 'fr') row1024 = m.firstRowBottom;
      if (w === 1280 && fonts && lang === 'fr') row1280 = m.firstRowBottom;
    }
    const want = lib.SIZES.map((s) => COLUMNS[s[0]]).join(',');
    rep.line(pg + ' page wider than the viewport', acc.overflow <= 0, acc.overflow + ' px');
    rep.line(pg + ' text outside its box, web fonts', acc.outside === 0, acc.outside);
    rep.line(pg + ' text outside its box, fallback stacks', acc.outsideFallback === 0, acc.outsideFallback);
    rep.line(pg + ' tile columns at the seven widths', acc.columns.join(',') === want, acc.columns.join(',') + ' (want ' + want + ')');
    rep.line(pg + ' headline lines, web fonts', acc.h1 > 0 && acc.h1 <= 2, acc.h1 || 'no h1 measured');
    rep.line(pg + ' gold button inside the viewport', acc.btnIn === acc.runs, acc.btnIn + ' of ' + acc.runs);
    rep.line(pg + ' gold button at or above y 640 at 360 px', btn360.length === 6 && Math.max.apply(null, btn360) <= 640, btn360.join(',') || 'no button');
    rep.line(pg + ' nothing on top of the gold button', acc.btnTop === acc.runs, acc.btnTop + ' of ' + acc.runs);
    rep.line(pg + ' one whole row of tiles in the first screen at 1024x768 (touch) and 1280x800', row1024 !== null && row1024 <= 768 && row1280 <= 800, Math.round(row1024) + ', ' + Math.round(row1280));
    rep.line(pg + ' pressable things overlapping', acc.overlaps === 0, acc.overlaps);
    // 375 x 553, a small iPhone's visible area
    for (const fonts of [true, false]) {
      const { page, context } = await lib.open(browser, srv.url + pg, { width: 375, height: 553, lang: 'fr', fonts });
      const m = await page.evaluate(measure); await context.close();
      const nameOk = m.fnameBottom !== undefined && m.fnameBottom <= 553;
      if (fonts) rep.line(pg + ' 375x553 web fonts: name whole, button top at or above 521', nameOk && m.btn && m.btn.top <= 521, 'name ' + Math.round(m.fnameBottom) + ', button top ' + (m.btn ? Math.round(m.btn.top) : '-'));
      else rep.line(pg + ' 375x553 fallback: picture and name whole', nameOk, 'name ' + Math.round(m.fnameBottom) + ', button top ' + (m.btn ? Math.round(m.btn.top) : '-'));
    }
    const c11 = lib.reporter('C11');
    c11.line(pg + ' pressable things under 48 px at 360 and 768', acc.small === 0, acc.small);
    acc.ex.slice(0, 8).forEach((e) => rep.note(e));
  }
  rep.note('card lines (primary button of a game card, 51 names beside the emblem) are checked by cards.js from T12');
  await browser.close(); await srv.close(); rep.end();
})().catch((e) => { console.error(e); process.exit(1); });
