'use strict';
// The play screen of a game on the design system: the HUD keeps its ground, outline and place, and takes
// the text rule of DESIGN.md 5 (labels and any other HUD text at 14 px or more, every part that can be
// pressed 48 px high or more), without moving or resizing the playfield.
//   node test/craft/playscreen.js [game-folder ...]      default: Les tours, the densest play screen
// The HUD is everything marked [data-play] outside the card. A run is started as a player starts it, and
// the screen is measured between two waves (Les tours shows its next-wave panel there) and during one.
const lib = require('./lib');
const games = lib.pagesFromArgs(['mathtd-html5']);
const SIZES = [[360, 800], [390, 844], [600, 960], [768, 1024], [1024, 768], [1440, 900]];
// What must stay in sight on the playfield, per game: one line added to the served game.js that returns the
// screen position of each place where a player can put a piece ("sites") and of each switch on the field.
// "today" is the number of sites whose centre was under a HUD part on main before the game was rebuilt
// (measured with the same line, between two waves, per width): the rebuilt screen may not hide more.
const FIELD = {
  'mathtd-html5': {
    line: ";window.__field = function () { const out = { sites: [], switches: [] }; for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) if (!PATH_SET.has(c + ',' + r)) out.sites.push(cellCenter(c, r)); for (const f of SELECTOR_CELLS) for (const cell of f) out.switches.push(cellCenter(cell[0], cell[1])); return out; };\n",
    today: { 360: 5, 390: 5, 600: 5, 768: 2, 1024: 0, 1440: 0 },
  },
};
const expose = (game) => async (page) => {
  if (!FIELD[game]) return;
  await page.route('**/game.js', async (route) => { const res = await route.fetch(); const body = await res.text(); const at = body.lastIndexOf('})();'); await route.fulfill({ response: res, body: body.slice(0, at) + FIELD[game].line + body.slice(at) }); });
};
// What a player does to move from "between two waves" to "during one", per game.
// A HUD that keeps a light ground of its own writes its labels in ink (Encre), at full strength like the paper
// of the others: paper on cream could not be read.
const LABEL = { 'numberfall-html5': 'rgb(10, 14, 30)', 'balancescale-html5': 'rgb(10, 14, 30)' };
const DURING = { 'mathtd-html5': async (page) => { await page.click('#wave-btn'); await page.waitForTimeout(400); } };

function measure() {
  const W = innerWidth; const H = innerHeight;
  const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const box = (el) => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  const name = (el) => (el.id ? '#' + el.id : '.' + String(el.className).split(' ').filter(Boolean).join('.')) ;
  // the HUD's solid parts: every pressable part, and every part that paints a ground of its own
  const roots = Array.from(document.querySelectorAll('[data-play]')).filter(vis);
  const parts = [];
  for (const root of roots) for (const el of [root].concat(Array.from(root.querySelectorAll('*')))) {
    if (!vis(el)) continue; const s = getComputedStyle(el);
    const pressable = el.matches('button, a[href], input, [role=button]');
    const painted = s.backgroundColor !== 'rgba(0, 0, 0, 0)' || s.backgroundImage !== 'none';
    const inside = parts.some((p) => p.el.contains(el));
    if (pressable) parts.push({ el, pressable: true }); else if (painted && !inside) parts.push({ el, pressable: false });
  }
  const top = parts.filter((p) => !parts.some((q) => q !== p && q.el.contains(p.el)));
  const overlaps = []; const outside = []; const small = [];
  for (let i = 0; i < top.length; i += 1) {
    const a = box(top[i].el);
    if (a.x < -0.5 || a.y < -0.5 || a.r > W + 0.5 || a.b > H + 0.5) outside.push(name(top[i].el));
    for (let j = i + 1; j < top.length; j += 1) { const c = box(top[j].el); const ox = Math.min(a.r, c.r) - Math.max(a.x, c.x); const oy = Math.min(a.b, c.b) - Math.max(a.y, c.y); if (ox > 0.5 && oy > 0.5) overlaps.push(name(top[i].el) + ' and ' + name(top[j].el) + ' by ' + Math.round(ox) + 'x' + Math.round(oy)); }
  }
  for (const p of parts) if (p.pressable) { const b = box(p.el); if (b.h < 47.5) small.push(name(p.el) + ' ' + Math.round(b.h) + ' px'); }
  const tiny = [];
  for (const root of roots) { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { const pe = n.parentElement; if (!n.textContent.trim() || !vis(pe)) continue; const fs = parseFloat(getComputedStyle(pe).fontSize); if (fs < 13.99) tiny.push(n.textContent.trim().slice(0, 16) + ' ' + fs + ' px'); } }
  const labels = Array.from(document.querySelectorAll('[data-play] .label, [data-play] .lbl')).filter(vis).map((el) => { const s = getComputedStyle(el); return { t: el.textContent, size: parseFloat(s.fontSize), weight: s.fontWeight, upper: s.textTransform, track: s.letterSpacing, color: s.color, family: s.fontFamily.split(',')[0].replace(/"/g, '') }; });
  const vals = Array.from(document.querySelectorAll('[data-play] .val')).filter(vis).map((el) => parseFloat(getComputedStyle(el).fontSize));
  const c = document.querySelector('canvas').getBoundingClientRect();
  // places for a piece, and switches, whose centre is under a HUD part
  const field = window.__field ? window.__field() : null; let hiddenSites = 0; const hiddenSwitches = [];
  if (field) {
    const boxes = top.map((p) => ({ n: name(p.el), b: box(p.el) }));
    const under = (p) => boxes.find((q) => p.x >= q.b.x && p.x <= q.b.r && p.y >= q.b.y && p.y <= q.b.b);
    const on = (p) => p.x > 0 && p.x < W && p.y > 0 && p.y < H;
    hiddenSites = field.sites.filter((p) => on(p) && under(p)).length;
    field.switches.filter((p) => on(p) && under(p)).forEach((p) => hiddenSwitches.push(under(p).n));
  }
  return { hiddenSites, hiddenSwitches, field: !!field, overlaps, outside, small, tiny, labels, vals, canvas: [c.left, c.top, c.width, c.height].join(' '), screen: [0, 0, W, H].join(' '), parts: top.length, pressables: parts.filter((p) => p.pressable).length };
}

(async () => {
  const srv = await lib.serve(); const browser = await lib.launch(); const rep = lib.reporter('T13');
  for (const game of games) {
    const g = games.length > 1 ? game + ' ' : ''; const url = srv.url + game + '/';
    const sum = { overlaps: [], outside: [], small: [], tiny: [], canvas: [], labels: [], vals: [], panel: [], renders: 0, parts: 0, pressables: 0, sites: [], switches: [] };
    for (const [w, h] of SIZES) for (const lang of lib.LANGS) {
      const { page, context } = await lib.open(browser, url, { width: w, height: h, lang, settle: 300, before: expose(game) });
      await page.click('[data-card="title"] [data-primary]'); await page.mouse.move(2, h / 2); await page.waitForTimeout(500);
      for (const moment of ['between', 'during']) {
        if (moment === 'during') { if (!DURING[game]) break; await DURING[game](page); }
        const m = await page.evaluate(measure); sum.renders += 1; const at = w + 'x' + h + ' ' + lang + ' ' + moment + ': ';
        m.overlaps.forEach((x) => sum.overlaps.push(at + x)); m.outside.forEach((x) => sum.outside.push(at + x)); m.small.forEach((x) => sum.small.push(at + x)); m.tiny.forEach((x) => sum.tiny.push(at + x));
        if (m.canvas !== m.screen) sum.canvas.push(at + m.canvas);
        m.labels.forEach((l) => { if (l.size < 13.99 || l.size > 14.01 || l.weight !== '700' || l.upper !== 'none' || (l.track !== 'normal' && l.track !== '0px') || l.color !== (LABEL[game] || 'rgb(255, 244, 220)') || l.family !== 'Andika') sum.labels.push(at + JSON.stringify(l)); });
        m.vals.forEach((v) => { if (Math.abs(v - 22) > 0.01) sum.vals.push(at + v + ' px'); });
        sum.parts = Math.max(sum.parts, m.parts); sum.pressables = Math.max(sum.pressables, m.pressables);
        if (m.field) { m.hiddenSwitches.forEach((x) => sum.switches.push(at + x)); if (moment === 'between') sum.sites.push({ w, lang, n: m.hiddenSites, today: FIELD[game].today[w] }); }
      }
      await context.close();
    }
    const show = (list) => list.length + (list.length ? ' (' + list.slice(0, 3).join('; ') + ')' : '');
    rep.line(g + 'play screen: HUD parts that overlap one another', sum.overlaps.length === 0, show(sum.overlaps) + ' in ' + sum.renders + ' renders, up to ' + sum.parts + ' parts');
    rep.line(g + 'play screen: HUD parts outside the screen', sum.outside.length === 0, show(sum.outside));
    rep.line(g + 'play screen: HUD text under 14 px', sum.tiny.length === 0, show(sum.tiny));
    rep.line(g + 'play screen: labels in Andika bold 14 px, sentence case, no tracking, ' + (LABEL[game] ? 'Encre (light HUD ground)' : 'Papier') + ' at full strength', sum.labels.length === 0, show(sum.labels));
    rep.line(g + 'play screen: numbers of the badges at 22 px', sum.vals.length === 0, show(sum.vals));
    rep.line(g + 'play screen: parts that can be pressed and are under 48 px high', sum.small.length === 0, show(sum.small) + ', up to ' + sum.pressables + ' pressable parts');
    rep.line(g + 'play screen: the canvas fills the screen as before (not moved, not resized)', sum.canvas.length === 0, show(sum.canvas));
    if (FIELD[game]) {
      const widths = SIZES.map((x) => x[0]); const worst = (w) => Math.max(...sum.sites.filter((x) => x.w === w).map((x) => x.n));
      rep.line(g + 'play screen: places for a tower hidden under a HUD part between two waves, no more than before at any width', sum.sites.length > 0 && sum.sites.every((x) => x.n <= x.today), widths.map((w) => w + ' px: ' + worst(w) + ' (before: ' + FIELD[game].today[w] + ')').join(', '));
      rep.line(g + 'play screen: switches of the field hidden under a HUD part', sum.switches.length === 0, show(sum.switches));
    }
  }
  await browser.close(); await srv.close(); rep.end();
})().catch((e) => { console.error(e); process.exit(1); });
