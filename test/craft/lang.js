'use strict';
// C6, the rendered lines. The table lints and helper formats are unit tests in test/smoke.test.js.
//   node test/craft/lang.js [page ...]      default: index.html
const fs = require('fs');
const path = require('path');
const lib = require('./lib');

(async () => {
  const rep = lib.reporter('C6');
  const pages = lib.pagesFromArgs(['index.html']);
  const srv = await lib.serve(); const browser = await lib.launch();
  for (const pg of pages) {
    let keyed = 0; let keyedOk = 0; let langOk = 0; let oneLine = 0; let oneLineBad = 0; let names3 = 0; const ex = [];
    for (const lang of lib.LANGS) {
      const { page, context } = await lib.open(browser, srv.url + pg, { width: 360, height: 800, lang, settle: 500 });
      const d = await page.evaluate((lang) => {
        const T = (window.MathArcadeStrings || {});
        const norm = (s) => String(s).replace(/\s+/g, ' ').trim();
        const out = { keyed: 0, ok: 0, htmlLang: document.documentElement.lang, bad: [], one: 0, oneBad: [], names3: 0 };
        for (const el of document.querySelectorAll('[data-k]')) {
          out.keyed += 1; const row = T[el.dataset.k];
          // {@name.x} inside a sentence is another key of the table
          const want = row && row[lang] !== undefined ? row[lang].replace(/\{@([\w.]+)\}/g, (all, k) => (T[k] ? T[k][lang] : all)) : undefined; const html = el.dataset.kHtml !== undefined; const got = html ? el.innerHTML : el.textContent;
          const same = (x) => { if (!html) return x; const t = document.createElementNS(el.namespaceURI, el.localName); t.innerHTML = x; return t.innerHTML; }; // markup as the browser writes it back
          if (want !== undefined && norm(got) === norm(same(want))) out.ok += 1; else if (out.bad.length < 3) out.bad.push(el.dataset.k);
        }
        const lines = (el) => {
          // lines of text: the tops of the text nodes' boxes, grouped when closer than half a line (an icon or a
          // narrowed hyphen beside the text is not a line)
          const tops = []; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
          while (w.nextNode()) { if (!w.currentNode.textContent.trim()) continue; const r = document.createRange(); r.selectNodeContents(w.currentNode); for (const x of r.getClientRects()) if (x.width > 0) tops.push(x.top + x.height / 2); }
          tops.sort((p, q) => p - q); const half = (parseFloat(getComputedStyle(el).lineHeight) || 20) / 2; let n = 0; let last = -1e9;
          for (const t of tops) { if (t - last > half) n += 1; last = t; }
          return n;
        };
        for (const el of document.querySelectorAll('[data-primary] .face, .btn .face, [role=radio], .tmark, .flabel, nav a')) { if (!el.getBoundingClientRect().width) continue; out.one += 1; if (lines(el) > 1) out.oneBad.push(el.textContent.trim().slice(0, 24)); }
        for (const el of document.querySelectorAll('.tname, .fname')) if (lines(el) > 2) out.names3 += 1;
        return out;
      }, lang);
      keyed += d.keyed; keyedOk += d.ok; if (d.htmlLang === lang) langOk += 1; oneLine += d.one; oneLineBad += d.oneBad.length; names3 += d.names3;
      d.bad.forEach((k) => ex.push(lang + ' key ' + k)); d.oneBad.forEach((k) => ex.push(lang + ' two lines: ' + k));
      await context.close();
    }
    rep.line(pg + ' [data-k] elements show the table value', keyed > 0 && keyedOk === keyed, keyedOk + ' of ' + keyed);
    rep.line(pg + ' <html lang> equals the active language', langOk === 3, langOk + ' of 3');
    rep.line(pg + ' buttons, chooser and labels on one line at 360 px', oneLine > 0 && oneLineBad === 0, (oneLine - oneLineBad) + ' of ' + oneLine);
    rep.line(pg + ' game names on more than two lines at 360 px', names3 === 0, names3);
    // ?lang= wins over a stored pick; an unsupported browser language gets French
    const a = await lib.open(browser, srv.url + pg, { width: 390, height: 844, lang: 'es', storage: { mathArcadeLang: 'en', mathArcadeLangChosen: '1' } });
    const wins = await a.page.evaluate(() => document.documentElement.lang); await a.context.close();
    rep.line(pg + ' ?lang= wins over a stored pick', wins === 'es', wins);
    const b = await lib.open(browser, srv.url + pg, { width: 390, height: 844, lang: 'de', locale: 'de-DE', noLangParam: true });
    const fallback = await b.page.evaluate(() => document.documentElement.lang); await b.context.close();
    rep.line(pg + ' a browser in an unsupported language gets French', fallback === 'fr', fallback);
    const html = fs.readFileSync(path.join(lib.ROOT, pg), 'utf8');
    let css = (html.match(/<style[^>]*>[\s\S]*?<\/style>/g) || []).join('\n');
    for (const m of html.matchAll(/<link[^>]+href="([^"]+\.css)"/g)) { const f = path.join(lib.ROOT, path.dirname(pg), m[1]); if (fs.existsSync(f)) css += fs.readFileSync(f, 'utf8'); }
    const clamp = (css.match(/text-overflow|line-clamp/g) || []).length;
    rep.line(pg + ' text-overflow or line-clamp in the style sheets', clamp === 0, clamp);
    ex.slice(0, 8).forEach((e) => rep.note(e));
  }
  rep.note('"the language survives hub to game and back" and "one name everywhere" are added with T6 and T12');
  await browser.close(); await srv.close(); rep.end();
})().catch((e) => { console.error(e); process.exit(1); });
