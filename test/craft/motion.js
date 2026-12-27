'use strict';
// C4. Motion, and reduced motion. Hub lines and style sheet lines; card lines are in cards.js from T5 and T12.
//   node test/craft/motion.js [page ...]      default: index.html
const fs = require('fs');
const path = require('path');
const lib = require('./lib');

function sheetText(pg) {
  const html = fs.readFileSync(path.join(lib.ROOT, pg), 'utf8');
  let css = (html.match(/<style[^>]*>[\s\S]*?<\/style>/g) || []).join('\n');
  for (const m of html.matchAll(/<link[^>]+href="([^"]+\.css)"/g)) { const f = path.join(lib.ROOT, path.dirname(pg), m[1]); if (fs.existsSync(f)) css += '\n' + fs.readFileSync(f, 'utf8'); }
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

(async () => {
  const rep = lib.reporter('C4');
  const pages = lib.pagesFromArgs(['index.html']);
  const srv = await lib.serve(); const browser = await lib.launch();
  for (const pg of pages) {
    const css = sheetText(pg);
    const count = (re) => (css.match(re) || []).length;
    const hoverTransform = (css.match(/[^{}]*:hover[^{}]*\{[^}]*\}/g) || []).filter((r) => /transform|translate|scale|rotate/.test(r.split('{')[1])).length;
    const props = (css.match(/transition(?:-property)?\s*:[^;}]+/g) || []).join(' ').replace(/transition(?:-property)?\s*:/g, ' ');
    const badProps = (props.match(/\b(all|box-shadow|filter|background(?:-color)?|color|width|height|top|left|border(?:-color)?|margin|padding)\b/g) || []).length;
    const shadowAnimated = (css.match(/@keyframes[^{]+\{(?:[^{}]*\{[^}]*\})*[^{}]*\}/g) || []).filter((k) => /box-shadow/.test(k)).length + (/transition[^;}]*box-shadow/.test(css) ? 1 : 0);
    rep.line(pg + ' "infinite" in the style sheets', count(/\binfinite\b/g) === 0, count(/\binfinite\b/g));
    rep.line(pg + ' @view-transition', count(/@view-transition/g) === 0, count(/@view-transition/g));
    rep.line(pg + ' :hover rules that move something', hoverTransform === 0, hoverTransform);
    rep.line(pg + ' transitions on a property other than transform or opacity', badProps === 0, badProps);
    rep.line(pg + ' box-shadow inside a transition or keyframe', shadowAnimated === 0, shadowAnimated);
    for (const reduce of [false, true]) {
      const { page, context } = await lib.open(browser, srv.url + pg, { width: 390, height: 844, lang: 'fr', reducedMotion: reduce, settle: 600 });
      const running = () => page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
      const atLoad = await running();
      await page.waitForTimeout(3000);
      const idle = await running();
      const longest = await page.evaluate(() => { let mx = 0; for (const el of document.querySelectorAll('body *')) { const d = getComputedStyle(el).transitionDuration.split(',').map((x) => parseFloat(x) * (x.includes('ms') ? 1 : 1000)); mx = Math.max(mx, ...d); } return mx; });
      const tag = pg + (reduce ? ' reduced motion:' : ':');
      rep.line(tag + ' animations running with no input (after load, after 3 s)', atLoad === 0 && idle === 0, atLoad + ', ' + idle);
      if (!reduce) rep.line(tag + ' longest transition on the page', longest <= 120, longest + ' ms');
      else rep.line(tag + ' transitions left', longest === 0, longest + ' ms');
      if (!reduce) {
        const press = await page.evaluate(async () => {
          const el = document.querySelector('[data-primary]'); if (!el) return null;
          const face = el.querySelector('.face') || el; const slab = el.getBoundingClientRect();
          el.classList.add('is-pressed'); await new Promise((r) => setTimeout(r, 200));
          const t = getComputedStyle(face).transform; const after = el.getBoundingClientRect(); el.classList.remove('is-pressed');
          return { t, moved: Math.abs(after.top - slab.top) + Math.abs(after.height - slab.height) };
        });
        rep.line(tag + ' press: the face goes down 6 px, the slab does not move', !!press && /matrix\(1, 0, 0, 1, 0, 6\)/.test(press.t) && press.moved === 0, press ? press.t + ', slab moved ' + press.moved + ' px' : 'no [data-primary]');
      }
      await context.close();
    }
  }
  rep.note('card, dim, HUD number and new-best lines are checked by cards.js from T5 and T12');
  await browser.close(); await srv.close(); rep.end();
})().catch((e) => { console.error(e); process.exit(1); });
