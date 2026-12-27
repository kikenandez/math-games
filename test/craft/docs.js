'use strict';
// T18. DESIGN.md against what ships. The document's numbers are read from its own tables and sentences and
// compared with the style sheet, the scripts and the rendered pages. One line per group; every disagreement
// is listed, and the last line counts them.
//   node test/craft/docs.js
const fs = require('fs');
const path = require('path');
const lib = require('./lib');

const read = (rel) => fs.readFileSync(path.join(lib.ROOT, rel), 'utf8');
const doc = read('DESIGN.md');
const css = read('arcade-system.css').replace(/\/\*[\s\S]*?\*\//g, '');
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const section = (title) => { const a = doc.indexOf(title); if (a < 0) throw new Error('DESIGN.md has no "' + title + '"'); const b = doc.indexOf('\n## ', a + 1); return doc.slice(a, b < 0 ? doc.length : b); };
const rows = (text) => text.split('\n').filter((l) => l.startsWith('| ') && !/^\|\s*-/.test(l)).map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
const sentence = (re, what) => { const m = doc.match(re); if (!m) throw new Error('DESIGN.md no longer says ' + what); return m; };

// Columns of the type scale table and the width each is measured at.
const BANDS = [360, 600, 768, 1280];
// Where each token of the scale can be read: on the specimen, on the hub, or on Tape-lettre's cards.
const WHERE = {
  '--t-h1': ['specimen', '#s-h1'], '--t-sub': ['specimen', '#s-sub'], '--t-h2': ['specimen', '#s-h2'], '--t-h3': ['specimen', '#s-h3'],
  '--t-body': ['specimen', '#s-body'], '--t-fine': ['specimen', '#s-fine'], '--t-label-l': ['specimen', '#s-flabel'], '--t-label': ['specimen', '#s-tmark'],
  '--d-name': ['specimen', '#s-tname'], '--d-featured': ['specimen', '#s-fname'], '--d-button': ['specimen', '#s-primary .face'], '--t-button': ['specimen', '#s-plain .face'],
  '--d-wordmark': ['hub', '.wordmark'], '--t-step': ['title', '.step .stitle'], '--d-title': ['title', '[data-card-heading]'], '--d-number': ['end', '.chips .val'],
};

// "Andika **400**, 28 / 1.25" gives { weight: 400, size: 28, line: 1.25 }; "Lilita 24, face 56 px high" gives a face.
function cell(text, before) {
  if (text === 'same') return before;
  const first = text.split(';')[0].replace(/\*/g, '');
  const out = {};
  const w = first.match(/\b(400|700)\b/); if (w) out.weight = w[1];
  const rest = first.replace(/\b(400|700)\b,?/, '');
  const s = rest.match(/(\d+(?:\.\d+)?)(?:\s*\/\s*(\d+(?:\.\d+)?))?/); out.size = Number(s[1]); if (s[2]) out.line = Number(s[2]);
  const f = first.match(/face (\d+)/); if (f) out.face = Number(f[1]);
  return out;
}

const style = (sel) => { const el = document.querySelector(sel); if (!el) return null; const s = getComputedStyle(el); return { size: parseFloat(s.fontSize), weight: s.fontWeight, line: parseFloat(s.lineHeight), face: parseFloat(s.minHeight), family: s.fontFamily.split(',')[0].replace(/"/g, '').trim(), upper: s.textTransform }; };

function hubNumbers() {
  const r = (el) => { const b = el.getBoundingClientRect(); return { y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height), b: Math.round(b.bottom) }; };
  const h1 = document.querySelector('h1'); const cs = getComputedStyle(h1);
  const f = document.querySelector('.featured'); const btn = Array.from(document.querySelectorAll('[data-primary]')).filter((e) => e.getBoundingClientRect().width)[0];
  const grid = document.querySelector('.tiles'); const tiles = Array.from(grid.querySelectorAll('.tile'));
  const row1 = tiles.filter((t) => Math.abs(t.getBoundingClientRect().top - tiles[0].getBoundingClientRect().top) < 2);
  return { h1: parseFloat(cs.fontSize), lines: Math.round(h1.getBoundingClientRect().height / parseFloat(cs.lineHeight)), frame: r(f), pic: r(f.querySelector('.pic')), button: r(btn).b,
    cols: getComputedStyle(grid).gridTemplateColumns.split(' ').length, tile: r(tiles[0]).w, rowTop: r(tiles[0]).y, rowBottom: Math.max(...row1.map((t) => r(t).b)), names: Math.max(...row1.map((t) => r(t.querySelector('.tname')).b)) };
}

(async () => {
  const rep = lib.reporter('T18');
  const srv = await lib.serve(); const browser = await lib.launch();
  let disagreements = 0;
  const group = (name, bad, count) => { disagreements += bad.length; rep.line(name, bad.length === 0, bad.length ? bad.join('; ') : count + ' agree'); };

  // 1. Colours and the contrast ratios written beside them.
  {
    const bad = []; let n = 0; const tokens = {};
    for (const [token, value] of rows(section('## 2. Colour'))) {
      const t = token.match(/^`(--[a-z-]+)`$/); const h = value.match(/^`(#[0-9a-f]{6})`$/); if (!t || !h) continue;
      tokens[t[1]] = h[1]; n += 1;
      const m = css.match(new RegExp(t[1] + ':(#[0-9a-f]{6})')); if (!m || m[1] !== h[1]) bad.push(t[1] + ' ' + h[1] + ' (sheet: ' + (m ? m[1] : 'none') + ')');
    }
    if (n !== 6) bad.push(n + ' colour rows read, 6 expected');
    const name = { Papier: '--papier', Creux: '--creux', Jeton: '--jeton', Encre: '--encre' };
    const said = [];
    for (const [token, , role] of rows(section('## 2. Colour'))) {
      const t = token.match(/^`(--[a-z-]+)`/); if (!t || !role) continue;
      for (const m of role.matchAll(/(\d+\.\d):1 on (Papier|Creux)/g)) said.push([t[1], name[m[2]], m[1]]);
      for (const m of role.matchAll(/Encre on (Jeton|Creux) is (\d+\.\d):1/g)) said.push(['--encre', name[m[1]], m[2]]);
    }
    const lone = section('## 2. Colour').match(/as text or as a line on Papier \((\d+\.\d):1\)/); if (lone) said.push(['--jeton', '--papier', lone[1]]);
    for (const [fg, bg, ratio] of said) { n += 1; const got = lib.contrast(hex(tokens[fg]), hex(tokens[bg])).toFixed(1); if (got !== ratio) bad.push(fg + ' on ' + bg + ' ' + ratio + ' (computed ' + got + ')'); }
    if (said.length < 7) bad.push(said.length + ' contrast ratios read, 7 expected');
    group('colours and their contrast ratios', bad, n);
  }

  // 2. Font stacks and the size of each fallback face.
  {
    const bad = []; let n = 0; const squeeze = (v) => v.replace(/\s+/g, '').replace(/;$/, '');
    const block = section('## 3. Type').match(/```\n([\s\S]*?)```/)[1];
    for (const v of ['--display', '--text']) { n += 1; const d = block.match(new RegExp(v + ':([^;]+);')); const c = css.match(new RegExp(v + ':([^;]+);')); if (!d || !c || squeeze(d[1]) !== squeeze(c[1])) bad.push(v + ' stack'); }
    const faces = (text) => Array.from(text.matchAll(/@font-face\s*\{([^}]*)\}/g)).map((m) => squeeze((m[1].match(/font-family:\s*("[^"]+")/) || [])[1] + ' ' + (m[1].match(/font-weight:\s*(\d+)/) || [])[1] + ' ' + (m[1].match(/size-adjust:\s*(\d+%)/) || [])[1] + ' ' + (m[1].match(/src:([^;]+)/) || [])[1])).sort();
    const d = faces(block); const c = faces(css); n += d.length;
    if (d.join('|') !== c.join('|')) bad.push('fallback faces: document ' + d.length + ', sheet ' + c.length + (d.length === c.length ? ', a face differs' : ''));
    group('font stacks and fallback faces', bad, n);
  }

  // 3. The type scale, token by token, at one width of each column.
  {
    const bad = []; let n = 0; const table = rows(section('### Scale (exact, as rendered)')).filter((r) => /^`--/.test(r[0]));
    const want = {};
    for (const r of table) { const token = r[0].replace(/`/g, ''); let before = null; want[token] = BANDS.map((_, i) => (before = cell(r[1 + i], before))); want[token].text = r.slice(1, 5).join(' '); }
    const missing = Object.keys(want).filter((t) => !WHERE[t]); if (missing.length) bad.push('no place to measure ' + missing.join(', '));
    const storage = { letterwhack_best: '40' };
    for (let i = 0; i < BANDS.length; i += 1) {
      const pages = {};
      const open = async (kind) => {
        if (pages[kind]) return pages[kind];
        const url = srv.url + (kind === 'specimen' ? 'test/craft/specimen.html' : kind === 'hub' ? 'index.html' : 'letterwhack-html5/index.html');
        const o = await lib.open(browser, url, { width: BANDS[i], height: 900, lang: 'fr', storage });
        if (kind === 'end') await o.page.evaluate(() => window.MathArcadeShell.showCard('end'));
        return (pages[kind] = o);
      };
      for (const token of Object.keys(want)) {
        if (!WHERE[token]) continue; const [kind, sel] = WHERE[token]; const w = want[token][i];
        if (token === '--d-title' && i === 0) continue; // its first column has two sizes: read below, at 360 and 390 px
        const got = await (await open(kind)).page.evaluate(style, sel); n += 1;
        if (!got) { bad.push(token + ' at ' + BANDS[i] + ': nothing at ' + sel); continue; }
        const at = token + ' at ' + BANDS[i] + ' px: ';
        if (got.size !== w.size) bad.push(at + 'size ' + w.size + ' (page ' + got.size + ')');
        if (w.weight && got.weight !== w.weight) bad.push(at + 'weight ' + w.weight + ' (page ' + got.weight + ')');
        if (w.line && Math.abs(got.line - w.size * w.line) > 0.6) bad.push(at + 'line ' + w.line + ' (page ' + (got.line / got.size).toFixed(2) + ')');
        if (w.face && got.face !== w.face) bad.push(at + 'face ' + w.face + ' (page ' + got.face + ')');
        if (/^--d-/.test(token) && (got.family !== 'Lilita One' || got.upper !== 'uppercase')) bad.push(at + 'not Lilita One in capitals');
        if (/^--t-/.test(token) && got.family !== 'Andika') bad.push(at + 'not Andika');
      }
      for (const kind of Object.keys(pages)) await pages[kind].context.close();
    }
    // The two sizes the table gives beside a column's first: inside a card from 600 px, and under 375 px.
    const inCard = sentence(/\*\*(\d+) \/ 1\.5 inside a card\*\*/, 'the size of a sentence inside a card'); const narrow = sentence(/\*\*(\d+) under 375 px\*\*/, 'the title size under 375 px');
    {
      const a = await lib.open(browser, srv.url + 'letterwhack-html5/index.html', { width: 768, height: 900, lang: 'fr' });
      const body = await a.page.evaluate(style, '[data-card="title"] p'); await a.context.close(); n += 1;
      if (!body || body.size !== Number(inCard[1])) bad.push('a sentence inside a card from 600 px: ' + inCard[1] + ' (page ' + (body && body.size) + ')');
      const b = await lib.open(browser, srv.url + 'letterwhack-html5/index.html', { width: 360, height: 800, lang: 'fr' });
      const title = await b.page.evaluate(style, '[data-card-heading]'); await b.context.close(); n += 1;
      if (!title || title.size !== Number(narrow[1])) bad.push('card title under 375 px: ' + narrow[1] + ' (page ' + (title && title.size) + ')');
      // the column "under 600 px" of --d-title is read at 390 px, where the 22 px of the narrowest phones no longer applies
      const c = await lib.open(browser, srv.url + 'letterwhack-html5/index.html', { width: 390, height: 844, lang: 'fr' });
      const t390 = await c.page.evaluate(style, '[data-card-heading]'); await c.context.close(); n += 1;
      if (!t390 || t390.size !== want['--d-title'][0].size) bad.push('card title at 390 px: ' + want['--d-title'][0].size + ' (page ' + (t390 && t390.size) + ')');
    }
    group('type scale: ' + Object.keys(want).length + ' tokens at ' + BANDS.join(', ') + ' px', bad, n);
  }

  // 4. Levels, the slab, targets, the card.
  {
    const bad = []; let n = 0; const lv = {};
    for (const r of rows(section('### Levels'))) { const o = r[2].match(/(\d+) px/); const rad = r[3].match(/(\d+) px/); if (o && rad) lv[r[0]] = [o[1] + 'px', rad[1] + 'px']; }
    const slab = sentence(/\*\*the slab: (\d+) px\*\*/, 'the slab')[1] + 'px';
    const target = sentence(/Targets: (\d+) by \d+ px or more/, 'the size of a target')[1] + 'px';
    const cardW = sentence(/Width `min\(100vw - (\d+)px, (\d+)px\)`/, 'the width of a card');
    const { page, context } = await lib.open(browser, srv.url + 'test/craft/specimen.html', { width: 1280, height: 900, lang: 'fr' });
    const got = await page.evaluate(() => { const g = (s, p) => getComputedStyle(document.querySelector(s))[p]; return { l2o: g('#s-tile .face', 'borderTopWidth'), l2r: g('#s-tile .face', 'borderTopLeftRadius'), l1o: g('#s-figure', 'borderTopWidth'), l1r: g('#s-figure', 'borderTopLeftRadius'), fo: g('#s-featured', 'borderTopWidth'), fr: g('#s-featured', 'borderTopLeftRadius'), slab: g('#s-primary', 'paddingBottom'), tw: g('#s-lang button', 'width'), th: g('#s-lang button', 'height') }; });
    await context.close();
    const card = {};
    for (const w of [360, 1440]) { const o = await lib.open(browser, srv.url + 'letterwhack-html5/index.html', { width: w, height: 900, lang: 'fr' }); card[w] = await o.page.evaluate(() => { const c = document.querySelector('.card'); const s = getComputedStyle(c); return { w: Math.round(c.getBoundingClientRect().width), o: s.borderTopWidth, r: s.borderTopLeftRadius }; }); await o.context.close(); }
    const pairs = [['level 2 outline', lv['2'] && lv['2'][0], got.l2o], ['level 2 radius', lv['2'] && lv['2'][1], got.l2r], ['level 1 outline', lv['1'] && lv['1'][0], got.l1o], ['level 1 radius', lv['1'] && lv['1'][1], got.l1r],
      ['frame outline', lv.Frame && lv.Frame[0], got.fo], ['frame radius', lv.Frame && lv.Frame[1], got.fr], ['level 3 outline', lv['3'] && lv['3'][0], card[360].o], ['level 3 radius', lv['3'] && lv['3'][1], card[360].r],
      ['slab', slab, got.slab], ['target width', target, got.tw], ['target height', target, got.th],
      ['card width at 360 px', String(360 - Number(cardW[1])), String(card[360].w)], ['card width at 1440 px', cardW[2], String(card[1440].w)]];
    for (const [what, said, real] of pairs) { n += 1; if (said !== real) bad.push(what + ' ' + said + ' (page ' + real + ')'); }
    group('levels, slab, targets and the card', bad, n);
  }

  // 5. Breakpoints.
  {
    const bad = []; const said = sentence(/Breakpoints: \*\*([\d, ]+)\.\*\*/, 'its breakpoints')[1].split(',').map((v) => Number(v.trim()));
    const details = Array.from(doc.matchAll(/(?:Under|under|From|from) (\d{3}) px/g)).map((m) => Number(m[1]));
    const used = Array.from(new Set(Array.from(css.matchAll(/\(min-width:\s*(\d+)px\)/g)).map((m) => Number(m[1])))).sort((a, b) => a - b);
    for (const b of said) if (!used.includes(b)) bad.push(b + ' px is not a breakpoint of the sheet');
    for (const u of used) if (!said.includes(u) && !details.includes(u)) bad.push('the sheet changes at ' + u + ' px, which the document does not name');
    group('breakpoints (' + used.join(', ') + ' px in the sheet)', bad, said.length + used.length);
  }

  // 6. The hub's first screen and its tiles, in French, on a first visit.
  {
    const bad = []; let n = 0; const first = {};
    for (const r of rows(section('### The first screen at each width'))) {
      const v = r[0].match(/^(\d+) x (\d+)$/); if (!v) continue;
      const h = r[1].match(/(\d+) px, (\d) lines?/); const f = r[2].match(/(\d+) x (\d+); picture (\d+) x (\d+)|picture (\d+) x (\d+)/); const fr = r[2].match(/(\d+) x (\d+)/);
      const pic = r[2].match(/picture (?:column fixed at \d+ px \(picture )?(\d+) x (\d+)/);
      const b = r[3].match(/y (\d+)/); const cols = r[4].match(/(\d) columns of (\d+)/); const row = r[4].match(/\((\d+) to (\d+)/); const begins = r[4].match(/begins at y (\d+)/); const names = r[4].match(/end at y (\d+)/);
      first[v[1] + 'x' + v[2]] = { h1: h && Number(h[1]), lines: h && Number(h[2]), frame: fr && /^\D*(Stacked|Sideways|\*\*Sideways|\*\*Band)/.test(r[2]) && !/^Band, same/.test(r[2]) && fr ? [Number(fr[1]), Number(fr[2])] : null, pic: pic ? [Number(pic[1]), Number(pic[2])] : null,
        button: b && Number(b[1]), cols: cols && Number(cols[1]), tile: cols && Number(cols[2]), row: row ? [Number(row[1]), Number(row[2])] : null, begins: begins && Number(begins[1]), names: names && Number(names[1]), same: /same/.test(r[2]) }; void f;
    }
    const colsSaid = sentence(/\*\*Tile columns are fixed per breakpoint, not auto-fill: (\d) under 600 px; (\d) from 600 px; (\d) from 1024 px; (\d) from 1280 px\.\*\*/, 'its tile columns').slice(1, 5).map(Number);
    const widthsSaid = {}; for (const m of sentence(/Tile widths measured: ([^.]+)\./, 'its tile widths')[1].matchAll(/(\d+) \((\d+)(?: and (\d+))?\)/g)) { widthsSaid[m[2]] = Number(m[1]); if (m[3]) widthsSaid[m[3]] = Number(m[1]); }
    let prev = null;
    for (const [w, h] of lib.SIZES) {
      const key = w + 'x' + h; const said = first[key]; if (!said) { bad.push('no row for ' + key); continue; }
      const { page, context } = await lib.open(browser, srv.url + 'index.html', { width: w, height: h, lang: 'fr' });
      const got = await page.evaluate(hubNumbers); await context.close();
      const at = key + ': '; const eq = (what, a, b) => { n += 1; if (a !== b) bad.push(at + what + ' ' + a + ' (page ' + b + ')'); };
      eq('headline size', said.h1, got.h1); eq('headline lines', said.lines, got.lines); eq('button lower edge', said.button, got.button);
      const frame = said.frame || (said.same && prev.frame); const pic = said.pic || (said.same && prev.pic);
      eq('frame', frame.join(' x '), got.frame.w + ' x ' + got.frame.h); eq('picture', pic.join(' x '), got.pic.w + ' x ' + got.pic.h);
      prev = { frame, pic };
      const cols = w < 600 ? colsSaid[0] : w < 1024 ? colsSaid[1] : w < 1280 ? colsSaid[2] : colsSaid[3];
      eq('tile columns', cols, got.cols); if (said.cols) { eq('columns in the table', said.cols, got.cols); eq('tile width in the table', said.tile, got.tile); }
      eq('tile width', widthsSaid[w], got.tile);
      if (said.row) { eq('row 1 top', said.row[0], got.rowTop); eq('row 1 bottom', said.row[1], got.rowBottom); }
      if (said.begins) eq('row 1 begins', said.begins, got.rowTop);
      if (said.names) eq('names end', said.names, got.names);
    }
    const en = sentence(/\(English (\d+): its sub-headline takes 3 lines\)/, 'the English button at 360 px');
    { const { page, context } = await lib.open(browser, srv.url + 'index.html', { width: 360, height: 800, lang: 'en' }); const got = await page.evaluate(hubNumbers); await context.close(); n += 1; if (got.button !== Number(en[1])) bad.push('360x800 English button ' + en[1] + ' (page ' + got.button + ')'); }
    const small = sentence(/At 375 x 553 [^.]*?(\d+) px of the button's face are in view \(its upper edge at y (\d+)\)/, 'the small iPhone case');
    for (const fonts of [true, false]) { const { page, context } = await lib.open(browser, srv.url + 'index.html', { width: 375, height: 553, lang: 'fr', fonts }); const top = await page.evaluate(() => Math.round(document.querySelector('[data-primary] .face').getBoundingClientRect().top)); await context.close(); n += 1;
      if (top !== Number(small[2]) || 553 - top !== Number(small[1])) bad.push('375x553 ' + (fonts ? 'web fonts' : 'fallback') + ': button top ' + small[2] + ', ' + small[1] + ' px in view (page ' + top + ', ' + (553 - top) + ')'); }
    group('the hub: first screen at seven sizes, tile columns and widths', bad, n);
  }

  // 7. Motion times, and the other times the document states.
  {
    const bad = []; const m = section('## 9. Motion'); const juice = read('arcade-juice.js'); const shell = read('game-shell.js');
    const press = m.match(/goes down (\d+) px onto its slab in (\d+) ms/); const dim = m.match(/Fades in over (\d+) ms/); const pop = m.match(/scale 1 to ([\d.]+) and back, (\d+) ms/); const burst = m.match(/lasts ([\d.]+) s/);
    const quiet = sentence(/takes no tap and no key press for (\d+) ms/, 'the quiet time of a card raised in play'); const wide = sentence(/until the page is (\d+) rem wide/, 'where the log\'s list becomes a table'); const listed = sentence(/its last (\w+) games/, 'how many games the log lists');
    const checks = [
      ['press ' + (press && press[2]) + ' ms', press && new RegExp('transition:transform ' + press[2] + 'ms ease-out').test(css)],
      ['press ' + (press && press[1]) + ' px', press && new RegExp('translateY\\(' + press[1] + 'px\\)').test(css)],
      ['dim ' + (dim && dim[1]) + ' ms', dim && new RegExp('arcade-dim ' + dim[1] + 'ms').test(css)],
      ['pop ' + (pop && pop[2]) + ' ms', pop && new RegExp('arcade-bump ' + pop[2] + 'ms').test(css)],
      ['pop scale ' + (pop && pop[1]), pop && new RegExp('@keyframes arcade-bump\\s*\\{[^}]*scale\\(' + pop[1].replace('.', '\\.') + '\\)').test(css)],
      ['burst ' + (burst && burst[1]) + ' s', burst && new RegExp('BURST_MS = ' + Math.round(Number(burst[1]) * 1000) + ';').test(juice)],
      ['no loop', !/infinite/.test(css)],
      ['only transform and opacity animated', !Array.from(css.matchAll(/transition:([^;}]+)/g)).some((t) => !/^(transform|opacity|none)\b/.test(t[1].trim()))],
      ['quiet card ' + quiet[1] + ' ms', new RegExp('QUIET_MS = ' + quiet[1] + ';').test(shell)],
      ['log table from ' + wide[1] + ' rem', new RegExp('@container log \\(min-width:' + wide[1] + 'rem\\)').test(read('report.html'))],
      ['log lists ' + listed[1], listed[1] === 'eight' && /LISTED = 8;/.test(read('report.js'))],
    ];
    group('motion table and the other stated times', checks.filter((c) => !c[1]).map((c) => c[0]), checks.length);
  }

  rep.line('disagreements between DESIGN.md and what ships', disagreements === 0, disagreements);
  rep.end();
  await browser.close(); await srv.close();
})().catch((e) => { console.log('T18 FAIL ' + e.message); process.exitCode = 1; process.exit(1); });
