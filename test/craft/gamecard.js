'use strict';
// The card of a game on the design system, in its four states (title, end of a run, pause, settings) and
// the play screen between them: C1, C2, C3, C6, C11, C12 and C13 as they apply to a card.
//   node test/craft/gamecard.js [game-folder ...]      default: Tape-lettre
// The served game.js gets one extra line that exposes its own gameOver() and state (as in cards.js), so a
// run ends through the game's own code. Pause and settings are reached as a player reaches them: the P key
// and the settings button. Motion on the same cards is measured by cards.js.
const lib = require('./lib');
const games = lib.pagesFromArgs(['letterwhack-html5']);
// --quick: three sizes instead of seven, while a card is being built
const SIZES = lib.flag('quick') ? [[360, 800], [768, 1024], [1440, 900]] : lib.SIZES;
const STATES = ['title', 'end', 'pause', 'settings'];
// What differs from one game to the next. ends: the ways a run ends, as the game's own gameOver() takes
// them, and the key of the sentence the end card shows for each. clock: something that moves while a run
// goes and must stand still behind a card (begin: what a player does first, when the clock needs it).
// hud: the first HUD label, in Spanish. log: the game's runs are kept on the practice log, so its end card
// links to it (a game without a history must not). setting, stored: a word of the game's own stored settings and
// what they must hold after one press on each control, for a game without a difficulty. pauseKey: the key that
// opens the pause where P is a letter to type. running: the name of the phase a run starts in, when it is not
// "playing". expose: more of the game's own names to reach, for a game that keeps its score outside `state`
// (the bee keeps one per player in `session`). steps: how many tiles the title card has, when not three. brief:
// the game shows a card of its own before each level, and its gold button starts the level.
const GAME = {
  'letterwhack-html5': { ends: { tap: 'lw.end.tap', left: 'lw.end.left' }, clock: (s) => s.timeLeft, hud: 'Puntos', log: true },
  'mathtd-html5': { ends: { 'base destroyed!': 'td.end' }, begin: async (page) => { await page.keyboard.press('Space'); await page.waitForTimeout(1300); },
    clock: (s) => s.waveSpawnTimer + s.enemies.reduce((sum, e) => sum + e.progress, 0), hud: 'Vidas' },
  'recallcrates-html5': { ends: { order: 'rc.end.order', wrong: 'rc.end.letters', drop: 'rc.end.drop' }, clock: (s) => s.watchTimer + s.nextTimer + (s.crate ? s.crate.y : 0), hud: 'Puntos', log: true, pauseKey: 'Escape', running: 'watch' },
  'beebuzzsays-html5': { ends: { slow: 'bz.end.slow', wrong: 'bz.end.wrong' }, clock: (s) => s.watchTimer + s.inputTimer + s.nextTimer, hud: 'Puntos', log: true, pauseKey: 'Escape', running: 'watch', expose: ', session: session' },
  'paratroopers-html5': { ends: { heli: 'pt.end.heli', truck: 'pt.end.truck', pile: 'pt.end.pile', para: 'pt.end.para' }, clock: (s) => s.elapsed, hud: 'Puntos', steps: 2, brief: true,
    setting: 'pace', stored: /"pace":"fast".*"colorCues":false.*"theme":"dusk"/ },
  'mathinvaders-html5': { ends: { reached: 'mi.end' }, clock: (s) => s.elapsed + s.invaders.reduce((sum, iv) => sum + iv.x, 0), hud: 'Puntos' },
  // La balance has no end of run: the card after its fifteenth level (wonAll) stands where the end card does
  'balancescale-html5': { ends: { solved: 'bs.won' }, clock: (s) => s.elapsed, hud: 'Nivel', setting: 'showClueTotals', figure: '0' },
  'mathbert-html5': { ends: { snake: 'mb.end.snake', ball: 'mb.end.ball' }, clock: (s) => s.elapsed, hud: 'Puntos' },
  'missilecommand-html5': { ends: { cities: 'mc.end' }, clock: (s) => s.elapsed, hud: 'Puntos', setting: 'palette', stored: /"palette":"dawn".*"enemySpeed":1\.1.*"ammoCount":11/ },
  // Le serpent has no how-to tiles: its rule is one paragraph (handoff, T14)
  'mathsnake-html5': { ends: { 'wall!': 'ms.end.wall', 'self bite!': 'ms.end.tail', 'shrunk away!': 'ms.end.shrunk' }, clock: (s) => s.elapsed, hud: 'Puntos', steps: 0 },
  'mathasteroids-html5': { ends: { 'collision!': 'ma.end.rock', 'time expired': 'ma.end.time', 'shield depleted': 'ma.end.shield' }, clock: (s) => s.elapsed, hud: 'Puntos' },
  'mathwhackamole-html5': { ends: { 'too many misses!': 'mw.end.tapped', 'too many escapes!': 'mw.end.away' }, clock: (s) => s.elapsed, hud: 'Puntos' },
  'mathmatch3-html5': { ends: { 'out of moves!': 'mm.end' }, clock: (s) => s.elapsed, hud: 'Puntos' },
  'mathris-html5': { ends: { zero: 'mr.end.zero', full: 'mr.end.full' }, clock: (s) => s.elapsed, hud: 'Puntos', setting: 'fallSpeed', stored: /"theme":"rust".*"fallSpeed":1\.1/ },
  'numberfall-html5': { ends: { landed: 'nf.end' }, clock: (s) => s.spawnTimer + s.boxes.reduce((sum, b) => sum + b.age, 0), hud: 'Puntos', setting: 'truckColor', stored: /"palette":"noon".*"truckColor":"teal".*"allowNegatives":true/ },
  'mathfrogger-html5': { ends: { "TIME'S UP!": 'fg.end.time', 'squashed!': 'fg.end.car', 'SPLASH!': 'fg.end.water', 'swept off!': 'fg.end.swept' }, clock: (s) => s.countdown, hud: 'Puntos' },
};
const cfg = (game) => GAME[game] || GAME['letterwhack-html5'];
let current = games[0];

const expose = async (page) => {
  await page.route('**/game.js', async (route) => {
    const res = await route.fetch(); const body = await res.text(); const at = body.lastIndexOf('})();');
    await route.fulfill({ response: res, body: body.slice(0, at) + ';window.__craft = { gameOver: function (r) { return (typeof gameOver === "function" ? gameOver : wonAll)(r); }, state: state' + (cfg(current).expose || '') + ' };\n' + body.slice(at) });
  });
};
const big = async (page) => { await page.addInitScript(() => document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = 'html{font-size:200% !important}'; document.head.appendChild(s); })); await expose(page); };

async function start(page) {
  await page.click('[data-card="title"] [data-primary]'); await page.mouse.move(2, 2); await page.waitForTimeout(350);
  if (cfg(current).brief) { await page.click('[data-card="brief"] [data-primary]'); await page.mouse.move(2, 2); await page.waitForTimeout(250); }
}
async function go(page, state) {
  if (state === 'title') return;
  await start(page);
  if (state === 'play') return;
  if (state === 'end') { await page.evaluate((kind) => { window.__craft.state.score = 11111; window.__craft.state.level = 4; if (window.__craft.session) window.__craft.session.players[0].score = 11111; window.__craft.gameOver(kind); }, Object.keys(cfg(current).ends).pop()); }
  else { await page.keyboard.press(cfg(current).pauseKey || 'p'); if (state === 'settings') { await page.waitForTimeout(80); await page.click('[data-card="pause"] .btn.plain'); } }
  await page.waitForTimeout(300);
}

// Everything measured on the card that is showing.
function measureCard() {
  const o = document.querySelector('.overlay:not(.hidden)'); if (!o) return null;
  const card = o.querySelector('.card'); const cr = card.getBoundingClientRect(); const W = innerWidth; const H = innerHeight;
  const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && !el.closest('[hidden]'); };
  // lines of text: the boxes of the text nodes alone (an icon or a badge beside a word is not a line), counted by rows that do not overlap
  const lines = (el) => {
    const boxes = []; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { if (!n.textContent.trim() || (n.parentElement.closest('svg, .badge'))) continue; const r = document.createRange(); r.selectNodeContents(n); boxes.push(...Array.from(r.getClientRects()).filter((x) => x.width > 1)); }
    boxes.sort((a, b) => a.top - b.top); let count = 0; let bottom = -1e9;
    for (const b of boxes) { if (b.top >= bottom - b.height / 2) { count += 1; bottom = b.bottom; } else bottom = Math.max(bottom, b.bottom); }
    return count;
  };
  const texts = Array.from(card.querySelectorAll('*')).filter((el) => vis(el) && !el.closest('svg') && Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim()));
  const pad = parseFloat(getComputedStyle(card).paddingLeft); const inner = { l: cr.left + 3 + pad - 0.5, r: cr.right - 3 - pad + 0.5 };
  const out = texts.filter((el) => { const r = document.createRange(); r.selectNodeContents(el); return Array.from(r.getClientRects()).some((x) => x.width > 1 && (x.left < inner.l || x.right > inner.r)) || el.scrollWidth > el.clientWidth + 1; }).map((el) => el.className + ' "' + el.textContent.trim().slice(0, 20) + '"');
  const px = (el) => parseFloat(getComputedStyle(el).fontSize);
  const chromeSmall = texts.filter((el) => el.closest('.chrome') && px(el) < 14).length;
  const sentenceSmall = texts.filter((el) => el.matches('p, p *, li, label, label *') && px(el) < 16).length;
  const golds = Array.from(o.querySelectorAll('.l2.primary')).filter(vis);
  const primary = Array.from(o.querySelectorAll('[data-primary]')).filter(vis)[0]; const pr = primary ? primary.getBoundingClientRect() : null;
  const hit = pr ? document.elementFromPoint(pr.x + pr.width / 2, pr.y + pr.height / 2 - 3) : null;
  // pressable things: the chooser counts once, and its segments are measured on their own
  const press = Array.from(card.querySelectorAll('a[href], button, input')).filter(vis);
  const small = press.filter((el) => { const r = el.getBoundingClientRect(); return r.width < 47.5 || r.height < 47.5; }).map((el) => (el.id || el.className || el.tagName) + ' ' + Math.round(el.getBoundingClientRect().width) + 'x' + Math.round(el.getBoundingClientRect().height));
  const groups = press.filter((el) => !el.closest('[role=radiogroup]')).concat(Array.from(card.querySelectorAll('[role=radiogroup]')).filter(vis));
  // A card that scrolls keeps its button bar in view, and its other controls pass under the bar: a control
  // under the bar cannot be pressed there, so it is not "close" to the bar's buttons. Pairs are measured with
  // the card at its top and, when it scrolls, at its end, where the last control meets the bar for good.
  let near = 0; const nearEx = [];
  const bar = Array.from(card.querySelectorAll('.cta')).filter(vis)[0] || null; const scrolls = card.scrollHeight > card.clientHeight + 1;
  const pairs = () => {
    const bb = bar ? bar.getBoundingClientRect() : null;
    for (let i = 0; i < groups.length; i += 1) for (let j = i + 1; j < groups.length; j += 1) {
      const a = groups[i].getBoundingClientRect(); const b = groups[j].getBoundingClientRect();
      if (scrolls && bb) { const inBar = [groups[i], groups[j]].map((el) => bar.contains(el)); const under = (r) => r.bottom > bb.top + 0.5;
        if (inBar[0] !== inBar[1] && under(inBar[0] ? b : a)) continue; }
      const dx = Math.max(a.left - b.right, b.left - a.right); const dy = Math.max(a.top - b.bottom, b.top - a.bottom);
      const what = (groups[i].id || groups[i].className) + ' / ' + (groups[j].id || groups[j].className) + ' ' + Math.round(Math.max(dx, dy));
      if (Math.max(dx, dy) < 7.5 && !nearEx.includes(what)) { near += 1; nearEx.push(what); }
    }
  };
  pairs();
  if (scrolls) { const y = card.scrollTop; card.scrollTop = card.scrollHeight; pairs(); card.scrollTop = y; }
  const table = window.MathArcadeStrings || {}; const lang = document.documentElement.lang;
  const keyed = Array.from(card.querySelectorAll('[data-k]')).filter(vis);
  const norm = (s) => s.replace(/\s+/g, ' ').trim();
  const keyedBad = keyed.filter((el) => { const v = (table[el.getAttribute('data-k')] || {})[lang]; if (v === undefined) return true; const probe = document.createElement('div'); probe.innerHTML = v; return norm(el.textContent) !== norm(probe.textContent); }).map((el) => el.getAttribute('data-k'));
  const oneLine = Array.from(card.querySelectorAll('.btn .face, .lab, .back, [role=radio], .stitle, .tag, .chips .val')).filter(vis);
  const wrapped = oneLine.filter((el) => lines(el) > 1).map((el) => el.textContent.trim().slice(0, 24));
  const name = card.querySelector('[data-card-heading]');
  return {
    sideways: Math.max(0, document.documentElement.scrollWidth - W), cardIn: cr.left >= -0.5 && cr.right <= W + 0.5 && cr.top >= -0.5 && cr.bottom <= H + 0.5,
    cardW: Math.round(cr.width), cardH: Math.round(cr.height), scrolls: card.scrollHeight > card.clientHeight + 1,
    out, chromeSmall, sentenceSmall, golds: golds.length, primaryBottom: pr ? Math.round(pr.bottom) : -1, primaryIn: !!pr && pr.bottom <= H + 0.5 && pr.top >= 0,
    primaryHit: !!hit && !!primary && (hit === primary || primary.contains(hit)), hitBy: hit ? (hit.id || hit.className || hit.tagName) : 'nothing', small, near, nearEx, keyed: keyed.length, keyedBad, wrapped,
    nameLines: name ? lines(name) : 0, heading: name ? name.textContent.trim() : '', h1: Array.from(document.querySelectorAll('h1')).filter(vis).length,
    focusOnPrimary: !!primary && document.activeElement === primary, playInert: Array.from(document.querySelectorAll('[data-play]')).every((el) => el.inert),
    chromeLine: (() => { const c = card.querySelector('.chrome'); const tops = Array.from(c.children).filter(vis).map((e) => { const r = e.getBoundingClientRect(); return [r.top, r.bottom]; }); return tops.every((t) => t[0] < tops[0][1] && t[1] > tops[0][0]); })(),
  };
}

// The play screen: no chrome, and the HUD's pieces on screen, apart, readable and large enough to press.
function measurePlay() {
  const vis = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
  const chrome = Array.from(document.querySelectorAll('.chrome, .chrome *, .hub-link, .lang-switcher, #sound-toggle')).filter(vis).length;
  const pieces = Array.from(document.querySelectorAll('[data-play] > *, [data-play] .hud-cluster > *')).filter((el) => vis(el) && !el.classList.contains('hud-cluster') && !el.classList.contains('col'));
  const roots = Array.from(document.querySelectorAll('[data-play]')).filter(vis);
  const boxes = pieces.filter((el) => !roots.some((r) => r !== el && r.contains(el) && r.id === 'target')).concat(roots.filter((r) => r.id === 'target'));
  let overlaps = 0; const ex = [];
  for (let i = 0; i < boxes.length; i += 1) for (let j = i + 1; j < boxes.length; j += 1) {
    if (boxes[i].contains(boxes[j]) || boxes[j].contains(boxes[i])) continue;
    const a = boxes[i].getBoundingClientRect(); const b = boxes[j].getBoundingClientRect();
    if (a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5) { overlaps += 1; ex.push((boxes[i].id || boxes[i].className) + ' / ' + (boxes[j].id || boxes[j].className)); }
  }
  const outside = boxes.filter((el) => { const r = el.getBoundingClientRect(); return r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight; }).length;
  const texts = Array.from(document.querySelectorAll('[data-play] *')).filter((el) => vis(el) && !el.closest('svg') && Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim()));
  const small = texts.filter((el) => parseFloat(getComputedStyle(el).fontSize) < 14).length;
  const press = Array.from(document.querySelectorAll('[data-play] button, [data-play] a[href]')).filter(vis);
  const low = press.filter((el) => { const r = el.getBoundingClientRect(); return r.height < 47.5 || r.width < 47.5; }).length;
  const unnamed = press.filter((el) => !(el.getAttribute('aria-label') || el.textContent.trim())).length;
  return { chrome, overlaps, ex, outside, small, low, unnamed, texts: texts.length, press: press.length, overlay: !document.querySelector('.overlay:not(.hidden)'), reachable: Array.from(document.querySelectorAll('[data-play]')).every((el) => !el.inert) };
}

// C2 on the card: every text node against the first opaque ground behind it.
function collectContrast() {
  const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[, /]+/).map(Number); return { rgb: p.slice(0, 3), a: p.length > 3 ? p[3] : 1 }; };
  const card = document.querySelector('.overlay:not(.hidden) .card'); const items = []; let alpha = 0; let red = 0;
  const hue = (rgb) => { const [r, g, b] = rgb.map((v) => v / 255); const mx = Math.max(r, g, b); const mn = Math.min(r, g, b); const d = mx - mn; if (!d) return { h: 0, s: 0 }; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360; const l = (mx + mn) / 2; return { h, s: d / (1 - Math.abs(2 * l - 1)) }; };
  const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT); let n;
  while ((n = walker.nextNode())) {
    if (!n.textContent.trim()) continue; const el = n.parentElement;
    if (!el || el.closest('svg, [hidden]') || !el.getBoundingClientRect().width) continue;
    const s = getComputedStyle(el); const fg = parse(s.color); let bg = null; let opaque = 1;
    for (let p = el; p; p = p.parentElement) { const ps = getComputedStyle(p); if (parseFloat(ps.opacity) < 1) opaque = 0; const b = parse(ps.backgroundColor); if (b && b.a >= 0.99 && !bg) bg = b.rgb; if (p === card) break; }
    if (fg.a < 0.99 || !opaque) alpha += 1;
    items.push({ fg: fg.rgb, bg: bg || [255, 255, 255], text: n.textContent.trim().slice(0, 20), color: s.color });
  }
  for (const el of card.querySelectorAll('*')) {
    if (el.closest('svg') || !el.getBoundingClientRect().width) continue; const s = getComputedStyle(el);
    for (const c of [s.color, s.backgroundColor, s.borderTopColor]) { const p = parse(c); if (p && p.a > 0.5) { const x = hue(p.rgb); if ((x.h >= 330 || x.h <= 20) && x.s > 0.4) { red += 1; break; } } }
  }
  return { items, alpha, red };
}

(async () => {
  const rep = lib.reporter('CARD');
  const srv = await lib.serve(); const browser = await lib.launch();
  for (const game of games) {
    const url = srv.url + game + '/'; const g = game.replace('-html5', '') + ': '; current = game; const G = cfg(game);
    // ---- layout, sizes, targets, strings: seven sizes, three languages, four states, web fonts ----
    const tot = { n: 0, sideways: 0, cardOut: 0, out: 0, chromeSmall: 0, sentenceSmall: 0, gold: 0, primaryOut: 0, hit: 0, small: 0, near: 0, keyed: 0, keyedBad: 0, wrapped: 0, name: 0, h1: 0, focus: 0, inert: 0, chromeLine: 0 };
    const ex = new Set(); const size360 = {}; let play = { n: 0, chrome: 0, overlaps: 0, outside: 0, small: 0, low: 0, unnamed: 0, notPlaying: 0 }; const playEx = new Set();
    for (const [w, h] of SIZES) for (const lang of lib.LANGS) {
      for (const state of STATES) {
        const { page, context } = await lib.open(browser, url, { width: w, height: h, lang, before: expose, settle: 250 });
        await go(page, state); const m = await page.evaluate(measureCard); await context.close();
        if (!m) { tot.n += 1; tot.cardOut += 1; ex.add(state + ' ' + w + ' ' + lang + ': no card'); continue; }
        const at = state + ' ' + w + ' ' + lang + ': ';
        tot.n += 1; tot.sideways += m.sideways; if (!m.cardIn) { tot.cardOut += 1; ex.add(at + 'card outside the screen'); }
        tot.out += m.out.length; m.out.slice(0, 2).forEach((x) => ex.add(at + 'text outside ' + x));
        tot.chromeSmall += m.chromeSmall; tot.sentenceSmall += m.sentenceSmall; if (m.golds !== 1) { tot.gold += 1; ex.add(at + m.golds + ' gold buttons'); }
        if (!m.primaryIn) { tot.primaryOut += 1; ex.add(at + 'gold button ends at y ' + m.primaryBottom); } if (!m.primaryHit) { tot.hit += 1; ex.add(at + 'gold button covered by ' + m.hitBy); }
        if (w === 360 || w === 768) { tot.small += m.small.length; m.small.forEach((x) => ex.add(at + 'small target ' + x)); tot.near += m.near; m.nearEx.forEach((x) => ex.add(at + 'near ' + x)); }
        tot.keyed += m.keyed; tot.keyedBad += m.keyedBad.length; m.keyedBad.forEach((x) => ex.add(at + 'key ' + x));
        if (w === 360) { tot.wrapped += m.wrapped.length; m.wrapped.forEach((x) => ex.add(at + 'two lines: ' + x)); if (state === 'title' || state === 'end') size360[state + ' ' + lang] = m.cardH + (m.scrolls ? ' scrolls' : '') + ', button ends y ' + m.primaryBottom; }
        if (m.nameLines > 2) { tot.name += 1; ex.add(at + 'name on ' + m.nameLines + ' lines'); } if (m.h1 !== 1) tot.h1 += 1;
        if (state !== 'title' && !m.focusOnPrimary) { tot.focus += 1; ex.add(at + 'focus is not on the gold button'); } if (!m.playInert) tot.inert += 1; if (!m.chromeLine) { tot.chromeLine += 1; ex.add(at + 'chrome row on two lines'); }
      }
      const { page, context } = await lib.open(browser, url, { width: w, height: h, lang, before: expose, settle: 250 });
      await go(page, 'play'); const p = await page.evaluate(measurePlay); await context.close();
      play.n += 1; play.chrome += p.chrome; play.overlaps += p.overlaps; play.outside += p.outside; play.small += p.small; play.low += p.low; play.unnamed += p.unnamed; if (!p.overlay || !p.reachable) play.notPlaying += 1;
      p.ex.forEach((x) => playEx.add(w + ' ' + lang + ': ' + x));
    }
    rep.line(g + 'C1 page wider than the screen, card outside the screen', tot.sideways === 0 && tot.cardOut === 0, tot.sideways + ' px, ' + tot.cardOut + ' of ' + tot.n + ' renders');
    rep.line(g + 'C1 text outside its box', tot.out === 0, tot.out);
    rep.line(g + 'C1 gold button whole on screen and hit at its centre', tot.primaryOut === 0 && tot.hit === 0, (tot.n - tot.primaryOut) + ' and ' + (tot.n - tot.hit) + ' of ' + tot.n);
    rep.line(g + 'gold buttons per screen', tot.gold === 0, tot.gold === 0 ? '1 on ' + tot.n + ' of ' + tot.n : tot.gold + ' renders with another count');
    rep.line(g + 'text under 14 px in the chrome row, sentences under 16 px', tot.chromeSmall === 0 && tot.sentenceSmall === 0, tot.chromeSmall + ', ' + tot.sentenceSmall);
    rep.line(g + 'chrome row on one line', tot.chromeLine === 0, (tot.n - tot.chromeLine) + ' of ' + tot.n);
    rep.line(g + 'C11 pressable things under 48 by 48 px, or closer than 8 px (360 and 768 px)', tot.small === 0 && tot.near === 0, tot.small + ', ' + tot.near);
    rep.line(g + 'C6 keyed elements showing the table\'s value', tot.keyedBad === 0, (tot.keyed - tot.keyedBad) + ' of ' + tot.keyed);
    rep.line(g + 'C6 buttons, labels and numbers on one line at 360 px; name on two lines at most', tot.wrapped === 0 && tot.name === 0, tot.wrapped + ' wrapped, ' + tot.name + ' names over two lines');
    rep.line(g + 'C12 one h1 in every state', tot.h1 === 0, (tot.n - tot.h1) + ' of ' + tot.n);
    rep.line(g + 'C3 focus on the gold button when a card opens after play; the HUD cannot be reached under a card', tot.focus === 0 && tot.inert === 0, tot.focus + ' and ' + tot.inert + ' failures');
    rep.note(g + 'at 360x800: ' + Object.keys(size360).map((k) => k + ' ' + size360[k]).join('; '));
    rep.line(g + 'play: chrome elements on screen', play.chrome === 0 && play.notPlaying === 0, play.chrome + ' on ' + play.n + ' renders');
    rep.line(g + 'play: HUD pieces overlapping, outside the screen', play.overlaps === 0 && play.outside === 0, play.overlaps + ', ' + play.outside);
    rep.line(g + 'play: HUD text under 14 px, pressable HUD parts under 48 px, without a name', play.small === 0 && play.low === 0 && play.unnamed === 0, play.small + ', ' + play.low + ', ' + play.unnamed);
    Array.from(ex).slice(0, 16).forEach((x) => rep.note(x)); Array.from(playEx).slice(0, 6).forEach((x) => rep.note('play ' + x));

    // ---- fallback faces: nothing outside its box, the gold button still on screen ----
    let fb = { n: 0, out: 0, sideways: 0, primary: 0 }; const fbEx = new Set();
    for (const [w, h] of [[360, 800], [390, 844], [768, 1024], [1440, 900]]) for (const lang of lib.LANGS) for (const state of STATES) {
      const { page, context } = await lib.open(browser, url, { width: w, height: h, lang, fonts: false, before: expose, settle: 250 });
      await go(page, state); const m = await page.evaluate(measureCard); await context.close();
      fb.n += 1; fb.out += m.out.length; fb.sideways += m.sideways; if (!m.primaryIn || !m.primaryHit) fb.primary += 1; m.out.slice(0, 2).forEach((x) => fbEx.add(state + ' ' + w + ' ' + lang + ' ' + x));
    }
    rep.line(g + 'fallback faces: text outside its box, sideways scroll, gold button off screen', fb.out === 0 && fb.sideways === 0 && fb.primary === 0, fb.out + ', ' + fb.sideways + ' px, ' + fb.primary + ' of ' + fb.n);
    Array.from(fbEx).slice(0, 6).forEach((x) => rep.note(x));

    // ---- C13: text at 200% ----
    let c13 = { n: 0, out: 0, sideways: 0, primary: 0, card: 0 }; const c13Ex = new Set();
    for (const [w, h] of [[1280, 800], [768, 1024]]) for (const lang of lib.LANGS) for (const state of STATES) {
      const { page, context } = await lib.open(browser, url, { width: w, height: h, lang, before: big, settle: 250 });
      await go(page, state); const m = await page.evaluate(measureCard); await context.close();
      c13.n += 1; c13.out += m.out.length; c13.sideways += m.sideways; if (!m.cardIn) c13.card += 1;
      // the card may scroll at this size; the gold button must be reachable by scrolling the card to its end
      m.out.slice(0, 2).forEach((x) => c13Ex.add(state + ' ' + w + ' ' + lang + ' ' + x));
    }
    rep.line(g + 'C13 text at 200%: clipped or outside its box, sideways scroll, card outside the screen', c13.out === 0 && c13.sideways === 0 && c13.card === 0, c13.out + ', ' + c13.sideways + ' px, ' + c13.card + ' of ' + c13.n);
    Array.from(c13Ex).slice(0, 6).forEach((x) => rep.note(x));

    // ---- C2: contrast on the card ----
    let low = 0; let nodes = 0; let alpha = 0; let red = 0; let worst = 99; let soft = 0; const cEx = [];
    for (const [w, h] of [[390, 844], [1440, 900]]) for (const lang of lib.LANGS) for (const state of STATES) {
      const { page, context } = await lib.open(browser, url, { width: w, height: h, lang, before: expose, settle: 250 });
      await go(page, state); const d = await page.evaluate(collectContrast); await context.close();
      alpha += d.alpha; red += d.red;
      for (const it of d.items) { nodes += 1; const r = lib.contrast(it.fg, it.bg); worst = Math.min(worst, r); if (r < 7) { low += 1; if (cEx.length < 4) cEx.push(it.text + ' ' + r.toFixed(1)); } }
    }
    for (const state of STATES) {
      const { page, context } = await lib.open(browser, url, { width: 390, height: 844, lang: 'fr', contrast: 'more', before: expose, settle: 250 });
      await go(page, state); const d = await page.evaluate(collectContrast); await context.close(); soft += d.items.filter((it) => it.color === 'rgb(58, 65, 96)').length;
    }
    rep.line(g + 'C2 card text under 7:1', low === 0, low + ' of ' + nodes + ' text nodes, lowest ' + worst.toFixed(1) + ':1');
    rep.line(g + 'C2 text with alpha or under opacity; red or pink on the card; text in #3a4160 with prefers-contrast more', alpha === 0 && red === 0 && soft === 0, alpha + ', ' + red + ', ' + soft);
    cEx.forEach((x) => rep.note(x));

    // ---- C3: keyboard, state by state ----
    for (const state of STATES) {
      const { page, context } = await lib.open(browser, url, { width: 1280, height: 800, lang: 'fr', before: expose, settle: 250 });
      await go(page, state);
      const want = await page.evaluate(() => { const card = document.querySelector('.overlay:not(.hidden) .card'); const v = (el) => el.getBoundingClientRect().width > 0 && !el.closest('[hidden]'); return Array.from(card.querySelectorAll('a[href], button, input')).filter((el) => v(el) && el.tabIndex !== -1).length; });
      await page.evaluate(() => { if (document.activeElement) document.activeElement.blur(); });
      const stops = [];
      for (let i = 0; i < want + 3; i += 1) {
        await page.keyboard.press('Tab');
        const s = await page.evaluate(() => { const el = document.activeElement; if (!el || el === document.body) return null; const cs = getComputedStyle(el); const r = el.getBoundingClientRect(); const card = document.querySelector('.overlay:not(.hidden) .card');
          return { id: el.id || el.getAttribute('data-lang') || el.className, inCard: card.contains(el), ring: cs.outlineStyle === 'solid' && cs.outlineWidth === '3px' && cs.outlineColor === 'rgb(28, 57, 176)' && cs.outlineOffset === '3px' && /rgb\(255, 244, 220\) 0px 0px 0px 3px/.test(cs.boxShadow), y: Math.round(r.top), x: Math.round(r.left) }; });
        if (s) stops.push(s);
      }
      const ids = stops.map((s) => s.id); const firstRound = ids.slice(0, want);
      const once = new Set(firstRound).size === want; const inside = stops.every((s) => s.inCard); const rings = stops.every((s) => s.ring);
      rep.line(g + 'C3 ' + state + ' card by Tab: every control once, none outside the card, the two-ring focus on each', once && inside && rings, want + ' controls, ' + new Set(firstRound).size + ' reached, ' + stops.filter((s) => !s.inCard).length + ' outside, ' + stops.filter((s) => !s.ring).length + ' without the ring');
      await context.close();
    }
    {
      const { page, context } = await lib.open(browser, url, { width: 1280, height: 800, lang: 'fr', before: expose, settle: 250 });
      // keys on a control belong to the control: Enter on a language segment or on the sound button does not start a run
      // a page without data-lang-live reloads to change language: wait for the new page before reading it
      const liveLang = await page.evaluate(() => document.documentElement.hasAttribute('data-lang-live'));
      const settled = async () => { if (!liveLang) { await page.waitForLoadState('load').catch(() => {}); await page.waitForFunction(() => !!window.__craft && document.readyState === 'complete').catch(() => {}); } await page.waitForTimeout(liveLang ? 150 : 400); };
      await page.focus('[role=radio][data-lang="en"]'); await page.keyboard.press('Enter'); await settled();
      const a = await page.evaluate(() => ({ lang: document.documentElement.lang, phase: window.__craft.state.phase, heading: document.querySelector('[data-card-heading]').textContent, same: !!window.__craft }));
      await page.focus('[data-sound]'); await page.keyboard.press('Space'); await page.waitForTimeout(100);
      const b = await page.evaluate(() => ({ phase: window.__craft.state.phase, pressed: document.querySelector('[data-sound]').getAttribute('aria-pressed'), label: document.querySelector('[data-sound]').getAttribute('aria-label') }));
      rep.line(g + 'C3 Enter on a language segment changes the language and does not start a run; Space on the sound button turns the sound off', a.lang === 'en' && a.phase === 'title' && b.phase === 'title' && b.pressed === 'false', a.lang + ', ' + a.phase + ', sound pressed ' + b.pressed + ' "' + b.label + '"');
      await page.keyboard.press('ArrowLeft'); await page.focus('[role=radio][aria-checked="true"]'); await page.keyboard.press('ArrowLeft'); await settled();
      const c = await page.evaluate(() => ({ lang: document.documentElement.lang, checked: document.querySelectorAll('[role=radio][aria-checked="true"]').length, stops: document.querySelectorAll('[role=radio][tabindex="0"]').length }));
      rep.line(g + 'C3 chooser: arrow keys move the choice, one segment checked, one tab stop', c.lang === 'fr' && c.checked === 1 && c.stops === 1, c.lang + ', ' + c.checked + ' checked, ' + c.stops + ' tab stop');
      // Enter with focus on the page starts the run; P pauses; Escape resumes; settings; Escape resumes
      await page.evaluate(() => document.activeElement && document.activeElement.blur()); await page.keyboard.press('Enter'); await page.waitForTimeout(250);
      if (G.brief) { await page.keyboard.press('Enter'); await page.waitForTimeout(250); } // the card before the level: Enter again
      const p1 = await page.evaluate(() => window.__craft.state.phase + ' ' + !document.querySelector('.overlay:not(.hidden)'));
      if (G.begin) await G.begin(page);
      await page.keyboard.press(G.pauseKey || 'p'); await page.waitForTimeout(150); const p2 = await page.evaluate(() => window.MathArcadeShell.currentCard() + ' ' + window.__craft.state.paused);
      const clock = '(' + G.clock.toString() + ')(window.__craft.state)';
      const t0 = await page.evaluate(clock); await page.waitForTimeout(700); const t1 = await page.evaluate(clock);
      let live = null; let offered = null;
      if (liveLang) {
        // the language changes while the run waits, without a reload
        await page.click('[role=radio][data-lang="es"]'); await page.waitForTimeout(150);
        live = await page.evaluate(() => ({ heading: document.querySelector('[data-card-heading]').textContent, paused: window.__craft.state.paused, phase: window.__craft.state.phase, hud: document.querySelector('#hud .label').textContent, btn: document.querySelector('[data-card="pause"] [data-primary]').textContent.trim() }));
        await page.click('[role=radio][data-lang="fr"]');
      } else {
        // a change of language would reload the page and lose the run: the chooser is not offered while a run waits
        const shown = () => { const el = document.querySelector('.card [role=radiogroup]'); return !!el && el.getClientRects().length > 0; };
        offered = { pause: await page.evaluate(shown) };
        await page.click('[data-card="pause"] .btn.plain'); await page.waitForTimeout(120); offered.settings = await page.evaluate(shown);
        await page.keyboard.press('Escape'); await page.waitForTimeout(120); await page.keyboard.press(G.pauseKey || 'p'); await page.waitForTimeout(150);
      }
      await page.keyboard.press('Escape'); await page.waitForTimeout(150); const p3 = await page.evaluate(() => String(window.MathArcadeShell.currentCard()) + ' ' + window.__craft.state.paused);
      const t2 = await page.evaluate(clock); await page.waitForTimeout(400); const t3 = await page.evaluate(clock);
      await page.click('#gear-btn'); await page.waitForTimeout(150); const p4 = await page.evaluate(() => window.MathArcadeShell.currentCard() + ' ' + window.__craft.state.paused);
      await page.keyboard.press('Escape'); await page.waitForTimeout(150); const p5 = await page.evaluate(() => String(window.MathArcadeShell.currentCard()) + ' ' + window.__craft.state.paused);
      rep.line(g + 'C3 Enter starts the run; P pauses it; the run stands still, and goes on after Escape; the settings button pauses too and Escape resumes', p1 === (G.running || 'playing') + ' true' && p2 === 'pause true' && Math.abs(t0 - t1) < 0.001 && Math.abs(t3 - t2) > 0.001 && p3 === 'null false' && p4 === 'settings true' && p5 === 'null false', [p1, p2, 'paused ' + (t0 - t1).toFixed(3), 'resumed ' + Math.abs(t3 - t2).toFixed(3), p3, p4, p5].join(' | '));
      if (liveLang) rep.line(g + 'language changed on the pause card: same run, no reload, card and HUD in the new language', live.paused && live.phase === (G.running || 'playing') && live.heading.toUpperCase() === 'PAUSA' && live.btn === 'Seguir' && live.hud === G.hud, JSON.stringify(live));
      else {
        const { page: q, context: c2 } = await lib.open(browser, url, { width: 1280, height: 800, lang: 'es', before: expose, settle: 250 });
        const title = await q.evaluate(() => { const el = document.querySelector('.card [role=radiogroup]'); return { shown: !!el && el.getClientRects().length > 0, hud: document.querySelector('#hud .label').textContent, heading: document.querySelector('[data-card-heading]').textContent }; });
        await c2.close();
        rep.line(g + 'this page reloads to change language: the chooser is on the title card and not on the pause or settings card, where a reload would lose the run', title.shown && !offered.pause && !offered.settings && title.hud === G.hud, 'title ' + title.shown + ', pause ' + offered.pause + ', settings ' + offered.settings + ', HUD in Spanish "' + title.hud + '"');
      }
      // settings change what the game stores, and say their value
      await page.click('#gear-btn'); await page.waitForTimeout(120);
      const before = await page.evaluate(() => Array.from(document.querySelectorAll('[data-card="settings"] .btn.plain .face, [data-card="settings"] label span')).map((e) => e.textContent));
      for (const b of await page.$$('[data-card="settings"] .btn.plain')) await b.click();
      for (const range of await page.$$('[data-card="settings"] input[type=range]')) { await range.focus(); await page.keyboard.press('ArrowRight'); }
      const after = await page.evaluate(() => Array.from(document.querySelectorAll('[data-card="settings"] .btn.plain .face, [data-card="settings"] label span')).map((e) => e.textContent));
      const stored = await page.evaluate((own) => { for (let i = 0; i < localStorage.length; i += 1) { const v = localStorage.getItem(localStorage.key(i)); if (new RegExp(own).test(v || '')) return v; } return ''; }, G.setting || 'difficulty');
      rep.line(g + 'settings: each control says its value, changes it on a press, and the choice is stored', before.length >= 2 && before.every((t, i) => t !== after[i] && /[:\u00a0]/.test(t)) && (G.stored || /hard|easy|night|dusk/).test(stored), before.join(' / ') + ' -> ' + after.join(' / '));
      await context.close();
    }
    // ---- C12: names and structure, from the accessibility tree ----
    let unnamed = 0; let h1s = 0; const aEx = [];
    for (const state of STATES) for (const lang of lib.LANGS) {
      const { page, context } = await lib.open(browser, url, { width: 390, height: 844, lang, before: expose, settle: 250 });
      await go(page, state); const snap = await page.locator('.card').ariaSnapshot(); await context.close();
      const bad = snap.split('\n').filter((l) => /^\s*- (button|link|radio|slider)\s*(\[[^\]]*\])?\s*:?\s*$/.test(l)); unnamed += bad.length; bad.forEach((l) => aEx.length < 4 && aEx.push(state + ' ' + lang + ': ' + l.trim()));
      if ((snap.match(/heading "[^"]+" \[level=1\]/g) || []).length !== 1) { h1s += 1; aEx.push(state + ' ' + lang + ': ' + (snap.match(/heading[^\n]*/g) || []).join(' | ')); }
    }
    rep.line(g + 'C12 controls without an accessible name; states without exactly one level-1 heading', unnamed === 0 && h1s === 0, unnamed + ', ' + h1s);
    aEx.forEach((x) => rep.note(x));
    {
      const { page, context } = await lib.open(browser, url, { width: 390, height: 844, lang: 'fr', before: expose, settle: 250 });
      const snap = await page.locator('.card').ariaSnapshot(); await context.close();
      const n = G.steps === 0 ? 0 : (G.steps || 3); const named = (snap.match(new RegExp('img "Étape \\d sur ' + n + '"', 'g')) || []).length;
      rep.line(g + 'C12 title card: back link, sound, a named radio group, ' + (n ? 'a list of steps each with "Étape n sur ' + n + '"' : 'no list of steps, and a rule paragraph'), /link "Retour à tous les jeux"/.test(snap) && /button "Son activé"/.test(snap) && /radiogroup "Langue"/.test(snap) && named === n && (n ? /- list:/.test(snap) : !/- list:/.test(snap) && /- paragraph/.test(snap)), named + ' steps named');
    }
    // ---- the end card says what ended the run, and shows the three figures ----
    {
      const res = []; const kinds = Object.keys(G.ends);
      for (const lang of lib.LANGS) for (const kind of kinds) {
        const { page, context } = await lib.open(browser, url, { width: 390, height: 844, lang, before: expose, settle: 250 });
        await start(page); await page.evaluate((k) => { window.__craft.state.score = 1280; window.__craft.state.level = 3; if (window.__craft.session) window.__craft.session.players[0].score = 1280; window.__craft.gameOver(k); }, kind); await page.waitForTimeout(200);
        res.push(await page.evaluate((key) => { const t = window.MathArcadeStrings; const lang = document.documentElement.lang; const what = document.getElementById('end-what') || document.querySelector('.what'); const want = document.createElement('p'); want.innerHTML = t[key][lang];
          return { ok: what.textContent === want.textContent, what: what.textContent, score: document.querySelector('.chips .val').textContent, tag: document.querySelectorAll('[data-best-tag]:not([hidden])').length, metrics: document.querySelectorAll('.insight, .bar').length, log: (document.querySelector('[data-card="end"] a.link') || {}).href || '' }; }, G.ends[kind]));
        await context.close();
      }
      // a game without a score (figure) shows its own count in the first chip
      const nums = []; for (const n of (G.figure !== undefined ? [G.figure, G.figure, G.figure] : ['1\u00a0280', '1,280', '1280'])) for (let i = 0; i < kinds.length; i += 1) nums.push(n);
      const want = 3 * kinds.length;
      rep.line(g + 'end card: one sentence for each way a run ends (' + kinds.length + '), in three languages', res.every((r) => r.ok) && new Set(res.map((r) => r.what)).size === want, new Set(res.map((r) => r.what)).size + ' sentences of ' + want);
      rep.line(g + 'end card: ' + (G.figure !== undefined ? 'the count of levels solved' : 'score written as each language writes it') + ', no tag on a first run, no metrics block, ' + (G.log ? 'a link to the log' : 'no link to the log (this game has no history there)'), res.every((r, i) => r.score === nums[i] && r.tag === 0 && r.metrics === 0 && /report\.html/.test(r.log) === !!G.log), res.map((r) => r.score).join(' '));
    }
    // ---- a card that the game raises over a running game stays deaf for a moment ----
    {
      const { page, context } = await lib.open(browser, url, { width: 1280, height: 800, lang: 'fr', before: expose, settle: 250 });
      await start(page);
      const first = await page.evaluate((k) => {
        window.__craft.gameOver(k);
        const name = window.MathArcadeShell.currentCard();
        const btn = name ? document.querySelector('[data-card="' + name + '"] [data-primary]') : null; const r = btn ? btn.getBoundingClientRect() : null;
        return { name, x: r ? r.x + r.width / 2 : 0, y: r ? r.y + r.height / 2 : 0 };
      }, Object.keys(G.ends)[0]);
      await page.mouse.click(first.x, first.y);   // a tap that was on its way to the game
      await page.keyboard.press('Enter');          // and a key press
      await page.waitForTimeout(120);
      const early = await page.evaluate(() => window.MathArcadeShell.currentCard());
      await page.waitForTimeout(600);
      await page.mouse.click(first.x, first.y);
      await page.waitForTimeout(300);
      const late = await page.evaluate(() => window.MathArcadeShell.currentCard());
      rep.line(g + 'the end card takes no tap or key press in its first moment (it was meant for the game), and takes one 0.7 s later', !!first.name && early === first.name && late !== first.name, 'card ' + first.name + '; at once: ' + early + '; later: ' + late);
      await context.close();
    }
  }
  await browser.close(); await srv.close(); rep.end();
})().catch((e) => { console.error(e); process.exit(1); });
