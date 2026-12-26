'use strict';
// T4. The system style sheet against DESIGN.md: computed sizes on the specimen at five widths, the six
// contrast pairs, and what the sheet must not contain.
//   node test/craft/system.js
const fs = require('fs');
const path = require('path');
const lib = require('./lib');
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const T = { papier: '#fff4dc', encre: '#0a0e1e', douce: '#3a4160', jeton: '#ffd24d', stylo: '#1c39b0', creux: '#f3e4bd' };
// [selector, property, value at 360, 600, 768, 1024, 1280]
const ROWS = [
  ['#s-h1', 'fontSize', '28px', '40px', '40px', '40px', '56px'], ['#s-h1', 'fontWeight', '400', '400', '400', '400', '400'],
  ['#s-sub', 'fontSize', '18px', '18px', '18px', '18px', '22px'],
  ['#s-h2', 'fontSize', '24px', '28px', '28px', '28px', '28px'], ['#s-h2', 'fontWeight', '700', '700', '700', '700', '700'],
  ['#s-h3', 'fontSize', '20px', '22px', '22px', '22px', '22px'],
  ['#s-body', 'fontSize', '18px', '18px', '18px', '18px', '18px'], ['#s-fine', 'fontSize', '16px', '16px', '16px', '16px', '16px'],
  ['#s-flabel', 'fontSize', '16px', '16px', '16px', '16px', '16px'], ['#s-tmark', 'fontSize', '14px', '14px', '14px', '14px', '14px'],
  ['#s-tname', 'fontSize', '18px', '18px', '20px', '20px', '20px'], ['#s-fname', 'fontSize', '24px', '24px', '32px', '32px', '32px'],
  ['#s-tname', 'textTransform', 'uppercase', 'uppercase', 'uppercase', 'uppercase', 'uppercase'],
  ['#s-primary .face', 'fontSize', '24px', '24px', '28px', '28px', '28px'], ['#s-primary .face', 'minHeight', '56px', '56px', '64px', '64px', '64px'],
  ['#s-primary', 'paddingBottom', '6px', '6px', '6px', '6px', '6px'], ['#s-primary .face', 'borderTopWidth', '3px', '3px', '3px', '3px', '3px'],
  ['#s-plain .face', 'fontSize', '18px', '18px', '18px', '18px', '18px'], ['#s-plain .face', 'minHeight', '48px', '48px', '48px', '48px', '48px'],
  ['#s-featured', 'borderTopLeftRadius', '24px', '24px', '24px', '24px', '24px'], ['#s-tile .face', 'borderTopLeftRadius', '14px', '14px', '14px', '14px', '14px'],
  ['#s-figure', 'borderTopWidth', '2px', '2px', '2px', '2px', '2px'], ['#s-figure', 'borderTopLeftRadius', '8px', '8px', '8px', '8px', '8px'],
  ['#s-lang button', 'width', '48px', '48px', '48px', '48px', '48px'], ['#s-lang button', 'height', '48px', '48px', '48px', '48px', '48px'],
];
const WIDTHS = [360, 600, 768, 1024, 1280];

(async () => {
  const rep = lib.reporter('T4');
  const css = fs.readFileSync(path.join(lib.ROOT, 'arcade-system.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const srv = await lib.serve(); const browser = await lib.launch();
  let ok = 0; let n = 0; const bad = [];
  for (let i = 0; i < WIDTHS.length; i += 1) {
    const { page, context } = await lib.open(browser, srv.url + 'test/craft/specimen.html', { width: WIDTHS[i], height: 900, lang: 'fr' });
    const got = await page.evaluate((rows) => rows.map((r) => { const el = document.querySelector(r[0]); return el ? getComputedStyle(el)[r[1]] : 'missing'; }), ROWS);
    ROWS.forEach((r, k) => { n += 1; if (got[k] === r[2 + i]) ok += 1; else bad.push(r[0] + ' ' + r[1] + ' at ' + WIDTHS[i] + ': ' + got[k] + ' (want ' + r[2 + i] + ')'); });
    if (i === 0) {
      const d = await page.evaluate(() => ({
        uses: document.querySelectorAll('#s-figure use[href="#forme"]').length, defs: document.querySelectorAll('#forme').length,
        icons: Array.from(document.querySelectorAll('#s-icons svg')).map((s) => { const r = s.getBoundingClientRect(); const cs = getComputedStyle(s); return r.width + 'x' + r.height + ' ' + cs.strokeWidth + ' ' + cs.fill; }),
        font: getComputedStyle(document.querySelector('#s-h1')).fontFamily.split(',')[0], disp: getComputedStyle(document.querySelector('#s-tname')).fontFamily.split(',')[0] }));
      rep.line('figure: one shape definition, four uses', d.defs === 1 && d.uses === 4, d.defs + ' definition, ' + d.uses + ' uses');
      rep.line('icons: 24 px box, 2.5 px stroke, no fill', d.icons.length === 10 && d.icons.every((x) => x === '24x24 2.5px none'), d.icons.length + ' icons, ' + Array.from(new Set(d.icons)).join(' | '));
      rep.line('families: text then display', /Andika/.test(d.font) && /Lilita One/.test(d.disp), d.font + ', ' + d.disp);
    }
    await context.close();
  }
  rep.line('computed values equal DESIGN.md at 360, 600, 768, 1024, 1280', ok === n, ok + ' of ' + n);
  bad.slice(0, 8).forEach((b) => rep.note(b));
  const pairs = [['encre', 'papier', 17.6], ['douce', 'papier', 9.1], ['douce', 'creux', 7.9], ['encre', 'jeton', 13.3], ['stylo', 'papier', 8.5], ['encre', 'creux', 15.2]];
  const worst = Math.max(...pairs.map((p) => Math.abs(lib.contrast(hex(T[p[0]]), hex(T[p[1]])) - p[2])));
  rep.line('six contrast pairs within 0.1 of the plan', worst <= 0.1, pairs.map((p) => lib.contrast(hex(T[p[0]]), hex(T[p[1]])).toFixed(1)).join(' '));
  const count = (re) => (css.match(re) || []).length;
  rep.line('gradient, infinite, text-overflow in the sheet', count(/gradient|infinite|text-overflow|line-clamp/g) === 0, count(/gradient|infinite|text-overflow|line-clamp/g));
  const colours = Array.from(new Set(css.match(/#[0-9a-fA-F]{3,8}\b/g) || [])).filter((c) => !Object.values(T).includes(c.toLowerCase()));
  rep.line('colours other than the six tokens', colours.length === 0, colours.join(' ') || '0');
  // the level 3 card has a static shadow (0 8px 0, 0 14px 0 from 600 px); nothing else has one, and none is animated
  const shadows = (css.match(/[^{}]+\{[^}]*box-shadow[^}]*\}/g) || []).filter((r) => !/focus/.test(r.split('{')[0]) && !(/^\s*\.card\s*$/.test(r.split('{')[0]) && /box-shadow:0 (8|14)px 0 var\(--encre\)/.test(r)));
  rep.line('box-shadow outside the focus ring and the card\'s static shadow', shadows.length === 0, shadows.length);
  const lengths = Array.from(new Set((css.replace(/@media[^{]+\{/g, '').match(/(?:margin|padding|gap|inset|top|left|right|bottom)[a-z-]*:[^;}]+/g) || []).join(' ').match(/\b\d+px/g) || []))
    .filter((v) => ![0, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 64, 14].includes(parseInt(v, 10)));
  rep.line('spacing values off the scale (4 8 12 16 24 32 48 64; 2, 3 and 6 are outlines and the slab, 14 the room under the card for its shadow)', lengths.length === 0, lengths.join(' ') || '0');
  await browser.close(); await srv.close(); rep.end();
})().catch((e) => { console.error(e); process.exit(1); });
