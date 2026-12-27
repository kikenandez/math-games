'use strict';
// The log page (report.html): the last games of the three letter games, for the adult beside the player.
// The page checks (responsive.js, contrast.js, focus.js, page.js) measure it empty; this one measures what
// only this page has: its two states (no game yet, and the saved-data fixture), the list that becomes a table,
// its words, its dates and numbers.
//   node test/craft/log.js [--quick]
const lib = require('./lib');
const { letterGames } = require('./fixture');

const PAGE = 'report.html';
const SIZES = lib.flag('quick') ? [[360, 800], [768, 1024], [1440, 900]] : lib.SIZES;
const NAMES = { fr: ['Tape-lettre', 'La caisse', 'L’abeille a dit'], en: ['Letter Tap', 'Recall Crates', 'Bee Buzz Says'], es: ['Toca la letra', 'La caja', 'La abeja dice'] };
const NOT_A_DIAGNOSIS = { fr: /Ce n’est pas un diagnostic\./, en: /not a diagnosis\./, es: /No son un diagnóstico\./ };
// Words of the old page that the new one does not say, in any language (shown text and names; the storage keys
// and the fields the games write keep theirs).
const REFUSED = /screening|d[ée]pistage|cribado|\bRT\b|\bTR\b|m[ée]dian|reversal|inversi[oó]n|signature|firma\b|errors?\b|erreurs?|errores/i;

// Everything measured in one pass over the page as it stands.
function measure() {
  const vw = window.innerWidth;
  const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const out = { side: document.documentElement.scrollWidth - vw, outside: [], clipped: [], small: [], over: [] };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  while ((n = walker.nextNode())) {
    const el = n.parentElement;
    if (!n.textContent.trim() || !el || el.closest('svg, script, style, noscript, caption, .skip') || !vis(el)) continue;
    const range = document.createRange(); range.selectNodeContents(n);
    for (const r of range.getClientRects()) if (r.width > 0 && (r.left < -0.5 || r.right > vw + 0.5)) { out.outside.push(n.textContent.trim().slice(0, 24)); break; }
    if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX !== 'visible') out.clipped.push(n.textContent.trim().slice(0, 24));
  }
  const press = Array.from(document.querySelectorAll('a[href], button')).filter((el) => vis(el) && !el.closest('.skip'));
  // A radio of the language chooser is measured by its own box; a link by its box as well.
  const boxes = press.map((el) => ({ el, r: el.getBoundingClientRect(), name: (el.getAttribute('aria-label') || el.textContent).trim() }));
  for (const b of boxes) if (b.r.height < 47.5 || b.r.width < 47.5) out.small.push(b.name + ' ' + Math.round(b.r.width) + 'x' + Math.round(b.r.height));
  for (let i = 0; i < boxes.length; i += 1) for (let j = i + 1; j < boxes.length; j += 1) {
    const a = boxes[i].r; const b = boxes[j].r;
    if (a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5) out.over.push(boxes[i].name + ' / ' + boxes[j].name);
  }
  // A cell's label and value on one line each, never on top of each other.
  out.cellOverlap = Array.from(document.querySelectorAll('.ltable td')).filter((td) => {
    const lab = td.querySelector('.lab'); const val = td.querySelector('.val');
    if (!lab || !vis(lab)) return false; const a = lab.getBoundingClientRect(); const b = val.getBoundingClientRect();
    return a.right > b.left + 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;
  }).length;
  out.stacked = !Array.from(document.querySelectorAll('.ltable thead')).some(vis);
  return out;
}

function contrastItems() {
  const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[, /]+/).map(Number); return { rgb: p.slice(0, 3), a: p.length > 3 ? p[3] : 1 }; };
  const hue = (rgb) => { const [r, g, b] = rgb.map((v) => v / 255); const mx = Math.max(r, g, b); const mn = Math.min(r, g, b); const d = mx - mn; if (!d) return { h: 0, s: 0 }; const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return { h: (h * 60 + 360) % 360, s: d / mx }; };
  const items = []; let alpha = 0; let red = 0;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  while ((n = walker.nextNode())) {
    const el = n.parentElement;
    if (!n.textContent.trim() || !el || el.closest('svg, script, style, noscript, [hidden], caption, .skip') || !el.getBoundingClientRect().width) continue;
    const s = getComputedStyle(el); const fg = parse(s.color); let bg = null; let opaque = 1;
    for (let p = el; p; p = p.parentElement) { const ps = getComputedStyle(p); if (parseFloat(ps.opacity) < 1) opaque = 0; const b = parse(ps.backgroundColor); if (b && b.a >= 0.99 && !bg) bg = b.rgb; }
    if (fg.a < 0.99 || !opaque) alpha += 1;
    items.push({ fg: fg.rgb, bg: bg || [255, 255, 255], text: n.textContent.trim().slice(0, 20), fine: !!el.closest('.fine') });
  }
  for (const el of document.body.querySelectorAll('*')) {
    if (el.closest('svg') || !el.getBoundingClientRect().width) continue; const s = getComputedStyle(el);
    for (const c of [s.color, s.backgroundColor, s.borderTopColor]) { const p = parse(c); if (p && p.a > 0.5) { const x = hue(p.rgb); if ((x.h >= 330 || x.h <= 20) && x.s > 0.4) { red += 1; break; } } }
  }
  return { items, alpha, red };
}

// What the page says, as a reader and a screen reader get it.
function words() {
  const shown = document.body.innerText;
  const named = Array.from(document.querySelectorAll('[aria-label], [title], caption')).map((el) => (el.getAttribute('aria-label') || '') + ' ' + (el.getAttribute('title') || '') + ' ' + (el.tagName === 'CAPTION' ? el.textContent : '')).join(' ');
  const sections = Array.from(document.querySelectorAll('#log-games section')).map((sec) => ({
    name: sec.querySelector('h2').textContent,
    empty: sec.querySelector('.empty') ? sec.querySelector('.empty').textContent : null,
    figures: Array.from(sec.querySelectorAll('.fig')).map((f) => [f.querySelector('dt').textContent, f.querySelector('dd').textContent]),
    caption: sec.querySelector('caption') ? sec.querySelector('caption').textContent : null,
    line: sec.querySelector('.caption') ? sec.querySelector('.caption').textContent : null,
    heads: Array.from(sec.querySelectorAll('th')).map((th) => th.textContent + '|' + th.getAttribute('scope')),
    rows: Array.from(sec.querySelectorAll('tbody tr')).map((tr) => Array.from(tr.querySelectorAll('td')).map((td) => [td.querySelector('.lab').textContent, td.querySelector('.val').textContent])),
    note: sec.querySelector('.typical') ? sec.querySelector('.typical').textContent : null,
  }));
  const keyed = Array.from(document.querySelectorAll('[data-k]')).map((el) => [el.getAttribute('data-k'), el.textContent, window.MathArcadeI18n.s(el.getAttribute('data-k'))]);
  return { shown, named, sections, keyed, title: document.title, lang: document.documentElement.lang, h1: Array.from(document.querySelectorAll('h1')).map((h) => h.textContent),
    back: (() => { const a = document.querySelector('a.back'); return a ? [a.getAttribute('href'), a.getAttribute('aria-label'), a.textContent.trim()] : null; })() };
}

(async () => {
  const rep = lib.reporter('LOG');
  const srv = await lib.serve(); const browser = await lib.launch();
  const url = srv.url + PAGE; const now = Date.now();
  const STATES = { empty: undefined, games: letterGames(now) };
  const errors = []; const bad = { side: [], outside: [], clipped: [], small: [], over: [], cell: [], form: [] }; let renders = 0;
  const said = {};

  for (const state of Object.keys(STATES)) for (const lang of lib.LANGS) for (const [w, h] of SIZES) {
    const { page, context, requests } = await lib.open(browser, url, { width: w, height: h, lang, storage: STATES[state] });
    page.on('pageerror', (e) => errors.push(state + ' ' + lang + ' ' + w + ': ' + e.message));
    const m = await page.evaluate(measure); const at = state + ' ' + lang + ' ' + w; renders += 1;
    if (m.side > 0) bad.side.push(at + ' ' + m.side + ' px');
    for (const key of ['outside', 'clipped', 'small', 'over']) if (m[key].length) bad[key].push(at + ' ' + m[key].join(', '));
    if (m.cellOverlap) bad.cell.push(at + ' ' + m.cellOverlap);
    // A list of games on a narrow page, a table with its header row once the page is 40 rem wide (a 688 px
    // screen at the usual text size): the measured sizes are on either side of it.
    if (state === 'games' && m.stacked !== (w < 768)) bad.form.push(at + (m.stacked ? ' list' : ' table'));
    if (w === SIZES[0][0] || w === SIZES[SIZES.length - 1][0]) said[state + ' ' + lang + ' ' + w] = Object.assign(await page.evaluate(words), { requests });
    await context.close();
  }
  rep.line('sideways scroll, two states, three languages, ' + SIZES.length + ' sizes', bad.side.length === 0, bad.side.length ? bad.side.join('; ') : '0 of ' + renders + ' renders');
  rep.line('text outside the screen', bad.outside.length === 0, bad.outside.join('; ') || 0);
  rep.line('text cut by its own box', bad.clipped.length === 0, bad.clipped.join('; ') || 0);
  rep.line('a label on top of its value in a row', bad.cell.length === 0, bad.cell.join('; ') || 0);
  rep.line('pressable things under 48 px', bad.small.length === 0, bad.small.join('; ') || 0);
  rep.line('pressable things overlapping', bad.over.length === 0, bad.over.join('; ') || 0);
  rep.line('a list of games to 600 px, a table from 768 px', bad.form.length === 0, bad.form.join('; ') || 'as expected');

  const wide = SIZES[SIZES.length - 1][0]; const narrow = SIZES[0][0];
  // Words.
  const problems = { keyed: [], names: [], refused: [], diag: [], empty: [], table: [], hosts: [] };
  for (const [at, w] of Object.entries(said)) {
    const [state, lang] = at.split(' ');
    for (const [key, text, want] of w.keyed) if (text !== want || !want) problems.keyed.push(at + ' ' + key);
    if (w.lang !== lang || w.h1.length !== 1 || w.title !== w.h1[0]) problems.names.push(at + ' title/h1/lang');
    if (w.sections.map((s) => s.name).join('|') !== NAMES[lang].join('|')) problems.names.push(at + ' ' + w.sections.map((s) => s.name).join('|'));
    if (!w.back || w.back[0] !== 'index.html' || !w.back[1] || !w.back[2]) problems.names.push(at + ' way back');
    const hit = (w.shown + ' ' + w.named + ' ' + w.title).match(REFUSED); if (hit) problems.refused.push(at + ' "' + hit[0] + '"');
    if (!NOT_A_DIAGNOSIS[lang].test(w.shown)) problems.diag.push(at);
    if (state === 'empty' && !(w.sections.length === 3 && w.sections.every((s) => s.empty && !s.figures.length && !s.caption))) problems.empty.push(at);
    if (state === 'games') for (const s of w.sections) {
      const ok = !s.empty && s.figures.length === 4 && s.heads.length === 5 && s.heads.every((x) => x.endsWith('|col')) && s.caption === s.name + ', ' + s.line
        && s.rows.length >= 1 && s.rows.length <= 8 && s.rows.every((r) => r.length === 5 && r.every(([lab, val], i) => lab === s.heads[i].split('|')[0] && val));
      if (!ok) problems.table.push(at + ' ' + s.name);
    }
    const other = w.requests.filter((r) => !r.startsWith(srv.url) && !/fonts\.(googleapis|gstatic)\.com/.test(r)).concat(w.requests.filter((r) => /i18n-legacy/.test(r)));
    if (other.length) problems.hosts.push(at + ' ' + other.join(' '));
  }
  rep.line('every keyed element shows its string of the table', problems.keyed.length === 0, problems.keyed.join('; ') || Object.values(said)[0].keyed.length + ' elements, three languages');
  rep.line('title, one h1, the three games by their names, a named way back', problems.names.length === 0, problems.names.join('; ') || 'yes');
  rep.line('words the page does not say (screening, median, reversal, error…), shown or named', problems.refused.length === 0, problems.refused.join('; ') || '0 in three languages, two states');
  rep.line('the "not a diagnosis" sentence, three languages, two states', problems.diag.length === 0, problems.diag.join('; ') || 'present');
  rep.line('no game yet: one sentence a game, no table, no figure', problems.empty.length === 0, problems.empty.join('; ') || 'yes');
  rep.line('with games: four figures, a captioned table of five named columns, each cell with its label', problems.table.length === 0, problems.table.join('; ') || 'yes');
  rep.line('other hosts than the fonts, or the old dictionary, asked for', problems.hosts.length === 0, problems.hosts.join('; ') || 0);

  // Figures and rows against the fixture, in French.
  const fr = said['games fr ' + wide].sections; const tape = fr[0];
  rep.line('Tape-lettre: ten games counted, eight listed, the most recent first', tape.figures[0][1] === '10' && tape.rows.length === 8 && tape.rows[0][0][1] === 'aujourd’hui' && tape.rows[1][0][1] === 'hier', tape.figures[0].join(' ') + ', ' + tape.rows.length + ' rows, ' + tape.rows[0][0][1] + ', ' + tape.rows[1][0][1]);
  rep.line('figures: last score, mirror letters in all, usual time', tape.figures[1][1] === '12\u00a0340' && tape.figures[2][1] === '27' && tape.figures[3][1] === '0,8\u00a0s', tape.figures.slice(1).map((f) => f[1]).join(' | '));
  rep.line('a time that was not recorded is a dash, not a zero', tape.rows[1][4][1] === '\u2013', JSON.stringify(tape.rows[1][4][1]));
  rep.line('the note on the usual time stands under the one table that has it', !!tape.note && !fr[1].note && !fr[2].note, tape.note ? 'under Tape-lettre only' : 'missing');
  rep.line('La caisse and L’abeille a dit: longest run and their own count', fr[1].figures[2][1] === '5' && fr[1].figures[3][1] === '3' && fr[2].figures[2][1] === '5' && fr[2].figures[3][1] === '2', fr[1].figures.map((f) => f[1]).join(' ') + ' | ' + fr[2].figures.map((f) => f[1]).join(' '));

  // Dates and numbers are the page's language, not the browser's.
  {
    const { page, context } = await lib.open(browser, url, { width: wide, height: 900, lang: 'fr', locale: 'en-US', storage: STATES.games });
    const got = (await page.evaluate(words)).sections[0]; await context.close();
    const dates = got.rows.map((r) => r[0][1]);
    const french = dates.every((d) => /^(aujourd’hui|hier|le\u00a0\d{1,2}\u00a0[a-zéû]+\.?(\u00a0\d{4})?)$/.test(d));
    rep.line('a French page in a browser set to en-US: French dates and numbers', french && JSON.stringify(got) === JSON.stringify(tape), dates.join(', ') + ' | ' + got.figures[1][1]);
    const all = letterGames(now);
    const { page: p2, context: c2 } = await lib.open(browser, url, { width: wide, height: 900, lang: 'fr', storage: { 'dyslexiaScreening.letterwhack': JSON.stringify({ history: JSON.parse(all['dyslexiaScreening.letterwhack']).history.slice(0, 2) }) } });
    const old = (await p2.evaluate(words)).sections[0].rows.map((r) => r[0][1]); await c2.close();
    rep.line('a date of another year says its year (the fixture\'s oldest, 400 days ago)', /\u00a0\d{4}$/.test(old[1]) && !/\d{4}$/.test(old[0]) === (new Date(now - 40 * 86400000).getFullYear() === new Date(now).getFullYear()), old.join(', '));
  }

  // The language changes in place, rows included, without a reload.
  {
    const { page, context } = await lib.open(browser, url, { width: wide, height: 900, lang: 'fr', storage: STATES.games });
    await page.evaluate(() => { window.__same = true; });
    await page.click('[data-lang="es"]'); await page.waitForTimeout(250);
    const es = await page.evaluate(words); const same = await page.evaluate(() => window.__same === true);
    const want = said['games es ' + wide];
    rep.line('FR to ES on the page: same page, every word and date as a Spanish load', same && JSON.stringify(es.sections) === JSON.stringify(want.sections) && es.title === want.title && es.lang === 'es', same ? es.sections[0].rows[0].map((c) => c[1]).join(' ') : 'reloaded');
    await context.close();
  }

  // Between the measured sizes: the widest list and the narrowest table, where a table is at its tightest.
  {
    const res = []; let failed = false;
    for (const w of [672, 688, 704, 720]) for (const lang of lib.LANGS) {
      const { page, context } = await lib.open(browser, url, { width: w, height: 900, lang, storage: STATES.games });
      const m = await page.evaluate(measure); await context.close();
      if (m.side > 0 || m.outside.length || m.clipped.length || m.cellOverlap) { failed = true; res.push(w + ' ' + lang + ' ' + m.side + ' px ' + m.outside.concat(m.clipped).join(',')); }
      else if (lang === 'fr') res.push(w + (m.stacked ? ' list' : ' table'));
    }
    rep.line('around the change from list to table (672 to 720 px, three languages)', !failed, res.join(', '));
  }

  // Contrast, with the games.
  {
    let low = 99; let under = 0; let alpha = 0; let red = 0; let count = 0;
    for (const w of [narrow, wide]) {
      const { page, context } = await lib.open(browser, url, { width: w, height: 900, lang: 'fr', storage: STATES.games });
      const c = await page.evaluate(contrastItems); await context.close();
      for (const it of c.items) { const r = lib.contrast(it.fg, it.bg); count += 1; if (r < low) low = r; if (r < (it.fine ? 4.5 : 7)) under += 1; }
      alpha += c.alpha; red += c.red;
    }
    rep.line('with games: text under 7:1 (4.5:1 for the small note), with alpha, red or pink', under === 0 && alpha === 0 && red === 0, under + ', ' + alpha + ', ' + red + ' of ' + count + ' text nodes, lowest ' + low.toFixed(1) + ':1');
  }

  // Keyboard, with the games: the skip link, the way back, the language chooser; the skip link lands on the page.
  {
    const { page, context } = await lib.open(browser, url, { width: wide, height: 900, lang: 'fr', storage: STATES.games });
    const stops = [];
    for (let i = 0; i < 8; i += 1) {
      await page.keyboard.press('Tab');
      const s = await page.evaluate(() => { const el = document.activeElement; return el && el !== document.body ? (el.className && String(el.className).split(' ')[0]) || el.getAttribute('data-lang') || el.tagName : null; });
      if (!s || stops.includes(s)) break; stops.push(s);
    }
    rep.line('Tab stops with games', stops.join(',') === 'skip,link,fr', stops.join(', '));
    await page.reload(); await page.keyboard.press('Tab'); await page.keyboard.press('Enter'); await page.waitForTimeout(150);
    rep.line('the skip link moves the focus to the page', await page.evaluate(() => document.activeElement && document.activeElement.id === 'suivi'), await page.evaluate(() => document.activeElement && document.activeElement.id));
    await context.close();
  }

  // Text at 200%, with the games.
  {
    const res = [];
    for (const w of [768, 1280]) {
      const { page, context } = await lib.open(browser, url, { width: w, height: 900, lang: 'fr', storage: STATES.games });
      await page.addStyleTag({ content: 'html{font-size:200%!important}' }); await page.waitForTimeout(300);
      const m = await page.evaluate(measure); res.push(w + ': ' + m.side + ' px, ' + (m.outside.length + m.clipped.length + m.cellOverlap) + ' texts'); await context.close();
      if (m.side > 0 || m.outside.length || m.clipped.length || m.cellOverlap) res.failed = true;
    }
    rep.line('text at 200% with games: sideways scroll, text cut or overlapping', !res.failed, res.join('; '));
  }

  // Saved data that is not what a game writes: the page says "no game yet" and does not break.
  {
    const odd = { 'dyslexiaScreening.letterwhack': '{not json', 'dyslexiaScreening.recallcrates': JSON.stringify({ history: 'x' }), 'dyslexiaScreening.beebuzzsays': JSON.stringify({ history: [null, { date: 'never', score: 'abc' }] }) };
    const { page, context } = await lib.open(browser, url, { width: narrow, height: 800, lang: 'fr', storage: odd });
    const errs = []; page.on('pageerror', (e) => errs.push(e.message)); await page.reload(); await page.waitForTimeout(200);
    const w = await page.evaluate(words); const m = await page.evaluate(measure);
    rep.line('damaged saved data: each game says "no game yet", nothing breaks', errs.length === 0 && w.sections.length === 3 && w.sections.every((sec) => !!sec.empty) && m.side <= 0, errs.join('; ') || w.sections.map((sec) => sec.empty).join(' | '));
    await context.close();
  }

  // Without JavaScript the page still says what it is and why it is empty.
  {
    const { page, context } = await lib.open(browser, url, { width: narrow, height: 800, lang: 'fr', js: false });
    const text = await page.locator('body').innerText();
    rep.line('without JavaScript: title, the sentence on a diagnosis, and why nothing is listed', /Suivi des jeux de lettres/.test(text) && NOT_A_DIAGNOSIS.fr.test(text) && /JavaScript/.test(text), text.replace(/\s+/g, ' ').slice(-90));
    await context.close();
  }

  rep.line('page errors', errors.length === 0, errors.join('; ') || 0);
  rep.end();
  await browser.close(); await srv.close();
})();
