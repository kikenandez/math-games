'use strict';
// T6, T8 and T10: what the standing checks do not measure on the hub.
//   node test/craft/hub.js
const lib = require('./lib');
// viewport: [frame, picture, lower edge of the gold button], French, web fonts (DESIGN.md 4)
const FIRST = { 360: ['328x355', '322x196', 568], 390: ['358x373', '352x214', 586], 600: ['552x184', '300x178', 439], 768: ['720x240', '393x234', 468], 1024: ['960x246', '403x240', 426], 1280: ['1200x246', '403x240', 377], 1440: ['1200x246', '403x240', 377] };
const H1 = { 360: 28, 390: 28, 600: 40, 768: 40, 1024: 40, 1280: 56, 1440: 56 };
const near = (got, want) => { const a = got.split('x').map(Number); const b = want.split('x').map(Number); return Math.abs(a[0] - b[0]) <= 8 && Math.abs(a[1] - b[1]) <= 8; };

(async () => {
  const rep = lib.reporter('T6');
  const srv = await lib.serve(); const browser = await lib.launch();
  const url = srv.url + 'index.html';
  // ---- first screen ----
  let ok = 0; const bad = []; let h1ok = 0;
  for (const [w, h] of lib.SIZES) {
    const { page, context } = await lib.open(browser, url, { width: w, height: h, lang: 'fr', touch: w <= 1024 });
    const m = await page.evaluate(() => { const b = (s) => document.querySelector(s).getBoundingClientRect(); const f = b('.featured'); const p = b('.featured .pic'); const cs = getComputedStyle(document.querySelector('h1'));
      return { frame: Math.round(f.width) + 'x' + Math.round(f.height), pic: Math.round(p.width) + 'x' + Math.round(p.height), btn: Math.round(b('[data-primary]').bottom), h1: parseFloat(cs.fontSize) + ' ' + cs.fontWeight }; });
    const want = FIRST[w];
    if (near(m.frame, want[0]) && near(m.pic, want[1]) && Math.abs(m.btn - want[2]) <= 8) ok += 1; else bad.push(w + ': ' + m.frame + ', ' + m.pic + ', ' + m.btn);
    if (m.h1 === H1[w] + ' 400') h1ok += 1;
    await context.close();
  }
  rep.line('first screen within 8 px of the proof at the seven sizes (frame, picture, button)', ok === 7, ok + ' of 7' + (bad.length ? ' (' + bad.join('; ') + ')' : ''));
  rep.line('headline 28, 40 or 56 px in weight 400', h1ok === 7, h1ok + ' of 7');
  // ---- order, featured game, figure, ids, with touch and with a mouse ----
  for (const touch of [true, false]) {
    const { page, context } = await lib.open(browser, url, { width: touch ? 390 : 1280, height: 844, lang: 'fr', touch });
    const d = await page.evaluate(() => {
      const reg = window.MathArcadeGames.map((g) => g.id); const out = { shelves: [], registry: true };
      for (const grid of document.querySelectorAll('.tiles')) {
        const tiles = Array.from(grid.querySelectorAll('.tile')); const pc = tiles.map((t) => t.hasAttribute('data-pc'));
        const firstPc = pc.indexOf(true); out.shelves.push(firstPc === -1 || pc.slice(firstPc).every(Boolean));
        const pos = tiles.map((t) => t.getBoundingClientRect()); for (let i = 1; i < pos.length; i += 1) if (pos[i].top < pos[i - 1].top - 1 || (Math.abs(pos[i].top - pos[i - 1].top) < 1 && pos[i].left < pos[i - 1].left)) out.screen = false;
        const ids = tiles.map((t) => t.dataset.game); const inReg = ids.slice().sort((a, b) => reg.indexOf(a) - reg.indexOf(b)); if (ids.join() !== inReg.join()) out.registry = false;
      }
      const all = Array.from(document.querySelectorAll('[id]')).map((e) => e.id); out.dup = all.length - new Set(all).size;
      const fig = document.querySelector('#lettres .tiles').firstElementChild; const tile = document.querySelector('#lettres .tile');
      out.figure = fig.classList.contains('figure') && fig.getBoundingClientRect().width > tile.getBoundingClientRect().width * 1.9;
      out.featured = document.querySelector('.featured').dataset.game; out.label = document.querySelector('.flabel').textContent;
      out.fname = document.querySelector('.fname').textContent; out.tname = document.querySelector('.tile[data-game="' + out.featured + '"] .tname').textContent;
      out.prog = document.querySelectorAll('.tprog').length; out.note = Array.from(document.querySelectorAll('.snote')).filter((n) => !n.hidden).length;
      out.aria = document.querySelector('[data-primary]').getAttribute('aria-label');
      return out;
    });
    const tag = touch ? 'touch: ' : 'mouse: ';
    if (touch) rep.line(tag + 'in every shelf each marked tile follows every unmarked one, in the document and on screen', d.shelves.every(Boolean) && d.screen !== false && d.note === 3, d.shelves.join(' ') + ', notes shown ' + d.note);
    else rep.line(tag + 'tiles in registry order, no note', d.registry && d.note === 0, String(d.registry));
    rep.line(tag + 'featured game on a first visit', d.featured === (touch ? 'mathfrogger' : 'numberfall') && d.label === 'Pour commencer' && d.fname === d.tname, d.featured + ', "' + d.label + '", ' + d.aria);
    rep.line(tag + 'the Lettres shelf begins with the figure, two columns wide', d.figure, String(d.figure));
    rep.line(tag + 'duplicate ids', d.dup === 0, d.dup);
    rep.line(tag + 'progress line on an untouched tile', d.prog === 0, d.prog + ' of 17');
    await context.close();
  }
  // ---- return visit ----
  {
    const storage = { 'mathArcade.lastPlayed.mathsnake': '2026-01-10T10:00:00.000Z', 'mathArcade.lastPlayed.numberfall': '2026-01-09T10:00:00.000Z', mathsnake_best: '1280', balancescale_solved: '15', mathtd_best: '0' };
    const { page, context } = await lib.open(browser, url, { width: 390, height: 844, lang: 'fr', storage });
    const d = await page.evaluate(() => ({ featured: document.querySelector('.featured').dataset.game, label: document.querySelector('.flabel').textContent, href: document.querySelector('[data-primary]').getAttribute('href'),
      lines: Array.from(document.querySelectorAll('.tprog')).map((e) => e.closest('.tile').dataset.game + ' = ' + e.textContent), dup: (() => { const a = Array.from(document.querySelectorAll('[id]')).map((e) => e.id); return a.length - new Set(a).size; })() }));
    rep.line('return visit: the last game played is featured', d.featured === 'mathsnake' && d.label === 'Ton dernier jeu' && d.href === 'mathsnake-html5/index.html' && d.dup === 0, d.featured + ', "' + d.label + '"');
    rep.line('progress lines with the deck\'s wording, only where there is one', d.lines.slice().sort().join(' | ') === 'balancescale = Tout résolu | mathsnake = Record\u00a0: 1\u00a0280', d.lines.join(' | '));
    await context.close();
  }
  // ---- language: chooser in place, then hub to game and back ----
  {
    let kept = 0; const seen = [];
    for (const lang of lib.LANGS) {
      const { page, context } = await lib.open(browser, url, { width: 1280, height: 800, lang: 'fr', noLangParam: true, locale: 'de-DE' });
      await page.click('[role=radio][data-lang="' + lang + '"]'); await page.waitForTimeout(150);
      const hub = await page.evaluate(() => ({ lang: document.documentElement.lang, play: document.querySelector('[data-primary] .face').textContent, checked: document.querySelector('[role=radio][aria-checked=true]').dataset.lang, title: document.title }));
      await page.click('.tile[data-game="mathfrogger"]'); await page.waitForLoadState('load'); await page.waitForTimeout(300);
      const game = await page.evaluate(() => document.documentElement.lang);
      await page.goBack(); await page.waitForLoadState('load'); await page.waitForTimeout(300);
      const back = await page.evaluate(() => ({ lang: document.documentElement.lang, featured: document.querySelector('.featured').dataset.game }));
      if (hub.lang === lang && hub.checked === lang && game === lang && back.lang === lang) kept += 1;
      seen.push(lang + ': ' + hub.play + ' / game ' + game + ' / back ' + back.lang + ', featured ' + back.featured);
      await context.close();
    }
    rep.line('a language picked on the chooser holds from hub to game and back', kept === 3, kept + ' of 3 (' + seen.join('; ') + ')');
  }
  // ---- chooser by keyboard, sound, table, gated sentences, mark ----
  {
    const { page, context } = await lib.open(browser, url, { width: 1280, height: 800, lang: 'fr' });
    await page.focus('[role=radio][aria-checked=true]'); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(100);
    const k = await page.evaluate(() => ({ lang: document.documentElement.lang, focus: document.activeElement.dataset.lang, stops: document.querySelectorAll('[role=radio][tabindex="0"]').length }));
    rep.line('chooser: the right arrow picks the next language and keeps the focus; one tab stop', k.lang === 'en' && k.focus === 'en' && k.stops === 1, k.lang + ', focus on ' + k.focus + ', ' + k.stops + ' stop');
    await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(100);
    const before = await page.evaluate(() => document.querySelector('[data-sound-label]').textContent);
    await page.click('[data-sound]'); await page.waitForTimeout(100);
    const s = await page.evaluate(() => ({ label: document.querySelector('[data-sound-label]').textContent, pressed: document.querySelector('[data-sound]').getAttribute('aria-pressed'), stored: localStorage.getItem('mathArcadeMuted'), floating: !!document.getElementById('sound-toggle') || !!document.querySelector('.lang-switcher') }));
    rep.line('sound button shows and stores its state; no floating controls', before === 'Son\u00a0: activé' && s.label === 'Son\u00a0: coupé' && s.pressed === 'false' && s.stored === '1' && !s.floating, before + ' -> ' + s.label);
    const t = await page.evaluate(() => { const reg = window.MathArcadeGames; const rows = Array.from(document.querySelectorAll('.gtable tbody tr')); const text = document.querySelector('#adultes').textContent;
      return { rows: rows.length, pc: rows.filter((r) => r.cells[2].dataset.k === 'screen.pc').length, regPc: reg.filter((g) => g.compatibility === 'pc').length, cats: ['math', 'letters'].map((c) => reg.filter((g) => g.category === c).length).join(','),
        gated: (text.match(/dyslexi|Rien n’est envoyé/g) || []).length, andika: /Andika/.test(text), figures: document.querySelectorAll('.figure').length, uses: document.querySelectorAll('.figure use[href="#forme"]').length, defs: document.querySelectorAll('#forme').length }; });
    rep.line('table of the games: 17 rows, computer-only rows agree with the registry', t.rows === 17 && t.pc === t.regPc && t.pc === 6, t.rows + ' rows, ' + t.pc + ' computer-only (registry ' + t.regPc + ')');
    rep.line('gated sentences absent (dyslexia, "Rien n\'est envoyé"); the Andika paragraph present', t.gated === 0 && t.andika, t.gated + ' occurrences');
    rep.line('the figure is one shape used four times, in both places', t.figures === 2 && t.uses === 8 && t.defs === 1, t.defs + ' definition, ' + t.uses + ' uses');
    await context.close();
  }
  for (const [w, size] of [[360, 40], [1280, 48]]) {
    const { page, context } = await lib.open(browser, url, { width: w, height: 800, lang: 'fr', scale: 2 });
    const box = await page.evaluate(() => { const r = document.querySelector('.mark').getBoundingClientRect(); const h = document.querySelector('.topin'); return { x: r.x, y: r.y, w: r.width, h: r.height, over: h.scrollWidth - h.clientWidth, rows: new Set(Array.from(h.children).filter((c) => c.getBoundingClientRect().width > 0).map((c) => Math.round(c.getBoundingClientRect().top + c.getBoundingClientRect().height / 2))).size, uses: document.querySelectorAll('#mark use[href="#mark-b"]').length + document.querySelectorAll('#mark #mark-b').length, text: document.querySelectorAll('#mark text').length }; });
    const shot = await page.screenshot({ clip: { x: box.x, y: box.y, width: box.w, height: box.h } });
    const open = await page.evaluate(async ({ data, size }) => { const img = new Image(); img.src = 'data:image/png;base64,' + data; await img.decode(); const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const k = img.width / 48; return [[17.4, 17.6], [30.6, 17.6], [17.4, 30.4], [30.6, 30.4]].filter(([x, y]) => { const p = g.getImageData(Math.round(x * k), Math.round(y * k), 1, 1).data; return Math.abs(p[0] - 255) < 6 && Math.abs(p[1] - 210) < 6 && Math.abs(p[2] - 77) < 6; }).length; }, { data: shot.toString('base64'), size });
    rep.line('mark at ' + size + ' px: four open bowls, one shape used four times, no text', Math.round(box.w) === size && open === 4 && box.uses === 4 && box.text === 0, Math.round(box.w) + ' px, ' + open + ' of 4 open, ' + box.uses + ' uses');
    if (w === 360) rep.line('header at 360 px: mark, wordmark and chooser on one row, no overflow', box.over <= 0 && box.rows === 1, box.over + ' px, ' + box.rows + ' row');
    await context.close();
  }
  await browser.close(); await srv.close(); rep.end();
})().catch((e) => { console.error(e); process.exit(1); });
