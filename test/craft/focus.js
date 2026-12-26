'use strict';
// C3. Keyboard focus: every control reached once, in visual order, with the two-ring focus.
//   node test/craft/focus.js [page ...]      default: index.html
const lib = require('./lib');
const STYLO = 'rgb(28, 57, 176)'; const PAPIER = 'rgb(255, 244, 220)';

(async () => {
  const rep = lib.reporter('C3');
  const pages = lib.pagesFromArgs(['index.html']);
  const srv = await lib.serve(); const browser = await lib.launch();
  for (const pg of pages) for (const [w, h] of [[390, 844], [1440, 900]]) {
    const { page, context } = await lib.open(browser, srv.url + pg, { width: w, height: h, lang: 'fr', touch: false });
    const want = await page.evaluate(() => Array.from(document.querySelectorAll('a[href], button, input:not([type=hidden]), [tabindex]')).filter((el) => {
      const r = el.getBoundingClientRect(); const s = getComputedStyle(el);
      if (el.tabIndex < 0 || el.disabled || s.visibility === 'hidden' || s.display === 'none') return false;
      if (el.closest('[role=radiogroup]') && el.getAttribute('aria-checked') !== 'true') return false; // one stop per chooser
      return r.width > 0 || el.classList.contains('skip');
    }).length);
    const stops = []; const seen = new Set();
    for (let i = 0; i < want + 20; i += 1) {
      await page.keyboard.press('Tab');
      const s = await page.evaluate(() => {
        const el = document.activeElement; if (!el || el === document.body) return null;
        if (!el.dataset.craftId) el.dataset.craftId = String(Math.random());
        const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
        return { id: el.dataset.craftId, top: r.top + window.scrollY, left: r.left, skip: el.classList.contains('skip'),
          outline: cs.outlineStyle + ' ' + cs.outlineWidth + ' ' + cs.outlineColor + ' ' + cs.outlineOffset, shadow: cs.boxShadow };
      });
      if (!s || seen.has(s.id)) break;
      seen.add(s.id); stops.push(s);
    }
    let inversions = 0;
    for (let i = 1; i < stops.length; i += 1) { const a = stops[i - 1]; const b = stops[i]; if (!a.skip && b.top < a.top - 8 && !(Math.abs(b.left - a.left) > 200)) inversions += 1; }
    const ringed = stops.filter((s) => s.outline.startsWith('solid 3px ' + STYLO) && s.outline.endsWith('3px') && s.shadow.includes(PAPIER)).length;
    const tag = pg + ' ' + w;
    rep.line(tag + ' controls reached once by Tab', stops.length === want, stops.length + ' of ' + want);
    rep.line(tag + ' stops out of visual order', inversions === 0, inversions);
    rep.line(tag + ' two-ring focus (3 px Papier gap, 3 px Stylo ring)', stops.length > 0 && ringed === stops.length, ringed + ' of ' + stops.length);
    rep.line(tag + ' first stop is the skip link', stops.length > 0 && stops[0].skip, stops.length ? String(stops[0].skip) : 'no stop');
    const chooser = await page.evaluate(() => { const g = document.querySelector('[role=radiogroup]'); return g ? { name: g.getAttribute('aria-label') || '', n: g.querySelectorAll('[role=radio]').length } : null; });
    rep.line(tag + ' language chooser is a named radio group', !!chooser && !!chooser.name && chooser.n === 3, chooser ? chooser.name + ', ' + chooser.n + ' options' : 'none');
    await context.close();
  }
  rep.note('card lines (focus inside a card, Escape) are checked by cards.js from T12');
  await browser.close(); await srv.close(); rep.end();
})().catch((e) => { console.error(e); process.exit(1); });
