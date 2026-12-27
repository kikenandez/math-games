'use strict';
// Les enchères: the menu, the card that hands the screen to the next player, the rules card, and the bar of
// buttons under the final picture. The game has no run against a clock, so the card check of the other games
// (gamecard.js) does not fit it; its cards are measured with the same code (cardmeasure.js).
//   node test/craft/bid.js [--quick]
// A game is played to its end through the game's own test hook (window.__bidChallenge): the bids are placed and
// the animations stepped by the game's own functions.
const lib = require('./lib');
const { measureCard, collectContrast } = require('./cardmeasure');

const GAME = 'bidchallenge-html5';
const SIZES = lib.flag('quick') ? [[360, 800], [768, 1024], [1440, 900]] : lib.SIZES;
const CARDS = ['title', 'rules', 'handoff'];
const NAME = { fr: 'Les enchères', en: 'Bid Challenge', es: 'La subasta' };
const prefs = (seats, more) => ({ bidchallenge_prefs: JSON.stringify(Object.assign({ seats, mode: 'seq', events: true, silent: true }, more || {})) });
const TWO = ['human', 'human', 'off', 'off'];
const SOLO = ['human', 'ai', 'ai', 'off'];

const card = (page) => page.evaluate(() => window.MathArcadeShell.currentCard());
const state = (page) => page.evaluate(() => window.__bidChallenge.state);
const focusNowhere = (page) => page.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); });

// Plays the game that is running to its end.
const finish = (page) => page.evaluate(() => {
  const g = window.__bidChallenge; let n = 0;
  while (g.state !== 'game_over' && n++ < 6000) {
    const s = g.state;
    if (s === 'handoff') g.go();
    else if (s === 'playing') { g.setBid(1 + (n % 3)); g.confirmBid(); }
    else if (s === 'plan') g.confirmPlan();
    else if (s === 'reveal') { for (let i = 0; i < 400 && !g.revealDone; i += 1) g.update(); g.continueReveal(); }
    else if (s === 'event') { for (let i = 0; i < 200; i += 1) g.update(); g.advance(); }
    else g.update();
  }
  window.__played = g.model;
  return g.state;
});

async function go(page, name) {
  if (name === 'rules') await page.click('#rules-btn');
  if (name === 'handoff') { await focusNowhere(page); await page.keyboard.press('Enter'); }
  await page.waitForTimeout(650);
}

// The bar under the final picture.
function measureBar() {
  const bar = document.querySelector('#endbar .bar'); const shown = !document.getElementById('endbar').hidden;
  const r = bar.getBoundingClientRect(); const W = innerWidth; const H = innerHeight;
  const vis = (el) => { const b = el.getBoundingClientRect(); return b.width > 0 && b.height > 0 && !el.closest('[hidden]'); };
  const buttons = Array.from(bar.querySelectorAll('button')).filter(vis);
  const small = buttons.filter((b) => { const x = b.getBoundingClientRect(); return x.width < 47.5 || x.height < 47.5; }).length;
  let near = 0;
  for (let i = 0; i < buttons.length; i += 1) for (let j = i + 1; j < buttons.length; j += 1) {
    const a = buttons[i].getBoundingClientRect(); const b = buttons[j].getBoundingClientRect();
    if (Math.max(Math.max(a.left - b.right, b.left - a.right), Math.max(a.top - b.bottom, b.top - a.bottom)) < 7.5) near += 1;
  }
  // the final picture is drawn at nine tenths of the board, 6 units from its top; its last line of text ends at 681
  const s = Math.min(W / 1180, H / 760); const pictureEnd = (H - 760 * s) / 2 + 681 * s;
  const texts = Array.from(bar.querySelectorAll('.face, .tag')).filter(vis);
  const table = window.MathArcadeStrings || {}; const lang = document.documentElement.lang;
  const keyedBad = Array.from(bar.querySelectorAll('[data-k]')).filter(vis).filter((el) => (table[el.getAttribute('data-k')] || {})[lang] !== el.textContent).length;
  return {
    shown, inside: r.left >= -0.5 && r.right <= W + 0.5 && r.bottom <= H + 0.5, overPicture: Math.round(Math.max(0, pictureEnd - r.top)),
    buttons: buttons.length, small, near, golds: bar.querySelectorAll('.l2.primary').length, tag: vis(bar.querySelector('[data-best-tag]')),
    smallText: texts.filter((el) => parseFloat(getComputedStyle(el).fontSize) < 14).length, keyedBad, sideways: Math.max(0, document.documentElement.scrollWidth - W),
    toggle: document.querySelector('#e-toggle .face').textContent,
  };
}

(async () => {
  const rep = lib.reporter('BID');
  const srv = await lib.serve(); const browser = await lib.launch();
  const url = srv.url + GAME + '/'; const errors = [];
  const open = async (opts) => {
    const o = await lib.open(browser, url, Object.assign({ width: 1280, height: 800, lang: 'fr', settle: 250 }, opts,
      { storage: opts && opts.fresh ? undefined : Object.assign(prefs(TWO), (opts && opts.storage) || {}) }));
    o.page.on('pageerror', (e) => errors.push(e.message));
    o.page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    return o;
  };

  // ---- the three cards: layout, sizes, targets, strings ----
  const tot = { n: 0, sideways: 0, cardOut: 0, out: 0, chromeSmall: 0, sentenceSmall: 0, gold: 0, primaryOut: 0, hit: 0, small: 0, near: 0, keyed: 0, keyedBad: 0, wrapped: 0, name: 0, h1: 0, focus: 0, chromeLine: 0, title: 0, six: 0 };
  const ex = new Set();
  for (const [w, h] of SIZES) for (const lang of lib.LANGS) for (const name of CARDS) {
    const { page, context } = await open({ width: w, height: h, lang });
    await go(page, name);
    const m = await page.evaluate(measureCard); const shown = await card(page); const title = await page.title();
    const at = name + ' ' + w + ' ' + lang + ': ';
    // on a card wide enough for three buttons abreast, the seats and the three settings show without scrolling
    if (name === 'title' && w >= 1024) {
      const hidden = await page.evaluate(() => { const bar = document.querySelector('.card .cta').getBoundingClientRect(); return Array.from(document.querySelectorAll('.pick .btn')).filter((b) => b.getBoundingClientRect().bottom > bar.top + 0.5).length; });
      if (hidden) { tot.six += 1; ex.add(at + hidden + ' menu buttons under the gold button'); }
    }
    await context.close();
    tot.n += 1;
    if (!m || shown !== name) { tot.cardOut += 1; ex.add(at + 'card is ' + shown); continue; }
    tot.sideways += m.sideways; if (!m.cardIn) { tot.cardOut += 1; ex.add(at + 'card outside the screen'); }
    tot.out += m.out.length; m.out.slice(0, 2).forEach((x) => ex.add(at + 'text outside ' + x));
    tot.chromeSmall += m.chromeSmall; tot.sentenceSmall += m.sentenceSmall; if (m.golds !== 1) { tot.gold += 1; ex.add(at + m.golds + ' gold buttons'); }
    if (!m.primaryIn) { tot.primaryOut += 1; ex.add(at + 'gold button ends at y ' + m.primaryBottom); } if (!m.primaryHit) { tot.hit += 1; ex.add(at + 'gold button covered by ' + m.hitBy); }
    if (w === 360 || w === 768) { tot.small += m.small.length; m.small.forEach((x) => ex.add(at + 'small target ' + x)); tot.near += m.near; m.nearEx.forEach((x) => ex.add(at + 'near ' + x)); }
    tot.keyed += m.keyed; tot.keyedBad += m.keyedBad.length; m.keyedBad.forEach((x) => ex.add(at + 'key ' + x));
    if (w === 360) { tot.wrapped += m.wrapped.length; m.wrapped.forEach((x) => ex.add(at + 'two lines: ' + x)); }
    if (m.nameLines > 2) { tot.name += 1; ex.add(at + 'name on ' + m.nameLines + ' lines'); } if (m.h1 !== 1) tot.h1 += 1;
    if (name !== 'title' && !m.focusOnPrimary) { tot.focus += 1; ex.add(at + 'focus is not on the gold button'); }
    if (!m.chromeLine) { tot.chromeLine += 1; ex.add(at + 'chrome row on two lines'); }
    if (title !== NAME[lang]) { tot.title += 1; ex.add(at + 'the tab says ' + title); }
  }
  rep.line('C1 page wider than the screen, card outside the screen', tot.sideways === 0 && tot.cardOut === 0, tot.sideways + ' px, ' + tot.cardOut + ' of ' + tot.n + ' renders');
  rep.line('C1 text outside its box', tot.out === 0, tot.out);
  rep.line('C1 gold button whole on screen and hit at its centre', tot.primaryOut === 0 && tot.hit === 0, (tot.n - tot.primaryOut) + ' and ' + (tot.n - tot.hit) + ' of ' + tot.n);
  rep.line('gold buttons per card', tot.gold === 0, tot.gold === 0 ? '1 on ' + tot.n + ' of ' + tot.n : tot.gold + ' renders with another count');
  rep.line('text under 14 px in the chrome row, sentences under 16 px', tot.chromeSmall === 0 && tot.sentenceSmall === 0, tot.chromeSmall + ', ' + tot.sentenceSmall);
  rep.line('chrome row on one line', tot.chromeLine === 0, (tot.n - tot.chromeLine) + ' of ' + tot.n);
  rep.line('C11 pressable things under 48 by 48 px, or closer than 8 px (360 and 768 px)', tot.small === 0 && tot.near === 0, tot.small + ', ' + tot.near);
  rep.line('C6 keyed elements showing the table\'s value', tot.keyedBad === 0, (tot.keyed - tot.keyedBad) + ' of ' + tot.keyed);
  rep.line('C6 buttons on one line at 360 px; heading on two lines at most', tot.wrapped === 0 && tot.name === 0, tot.wrapped + ' wrapped, ' + tot.name + ' headings over two lines');
  rep.line('C12 one h1 on every card, and the tab carries the game\'s name in each language', tot.h1 === 0 && tot.title === 0, (tot.n - tot.h1) + ' and ' + (tot.n - tot.title) + ' of ' + tot.n);
  rep.line('C3 focus on the gold button when the rules or the hand-off card opens', tot.focus === 0, tot.focus + ' failures');
  rep.line('the three seats and the three settings show without scrolling from 1024 px', tot.six === 0, tot.six + ' renders with a button under the fold');

  // ---- C2 on the cards: contrast, and no red ----
  let low = 0; let pairs = 0; let alpha = 0; let red = 0;
  for (const [w, h] of [[390, 844], [1280, 800]]) for (const lang of lib.LANGS) for (const name of CARDS) {
    const { page, context } = await open({ width: w, height: h, lang });
    await go(page, name);
    const c = await page.evaluate(collectContrast); await context.close();
    alpha += c.alpha; red += c.red;
    for (const it of c.items) { pairs += 1; if (lib.contrast(it.fg, it.bg) < 7) { low += 1; ex.add(name + ' ' + w + ' ' + lang + ': ' + it.text + ' ' + lib.contrast(it.fg, it.bg).toFixed(1)); } }
  }
  rep.line('C2 text under 7:1 on a card, text with transparency, red or pink on a card', low === 0 && alpha === 0 && red === 0, low + ' of ' + pairs + ', ' + alpha + ', ' + red);

  // ---- the bar under the final picture ----
  const bar = { n: 0, hidden: 0, outside: 0, over: 0, small: 0, near: 0, gold: 0, text: 0, keyed: 0, sideways: 0, card: 0, tag: 0 };
  for (const [w, h] of SIZES) for (const lang of lib.LANGS) {
    // a record of 1 point is beaten by any game, so the record tag is on the bar: its widest state
    const { page, context } = await open({ width: w, height: h, lang, storage: Object.assign(prefs(SOLO), { bidchallenge_best: '1' }) });
    await focusNowhere(page); await page.keyboard.press('Enter'); await finish(page); await page.waitForTimeout(150);
    const m = await page.evaluate(measureBar); const shown = await card(page); await context.close();
    const at = 'bar ' + w + ' ' + lang + ': ';
    bar.n += 1; if (!m.shown) bar.hidden += 1; if (!m.inside) { bar.outside += 1; ex.add(at + 'outside the screen'); }
    if (m.overPicture > 1) { bar.over += 1; ex.add(at + 'covers ' + m.overPicture + ' px of the picture'); }
    bar.small += m.small; bar.near += m.near; if (m.golds !== 1 || m.buttons !== 4) bar.gold += 1; bar.text += m.smallText; bar.keyed += m.keyedBad; bar.sideways += m.sideways;
    if (shown) bar.card += 1; if (!m.tag) bar.tag += 1;
  }
  rep.line('end: the bar shows, no card over the picture', bar.hidden === 0 && bar.card === 0, (bar.n - bar.hidden) + ' of ' + bar.n);
  rep.line('end: the bar is inside the screen and does not cover the picture, record tag included', bar.outside === 0 && bar.over === 0 && bar.sideways === 0 && bar.tag === 0, (bar.n - bar.outside) + ' and ' + (bar.n - bar.over) + ' of ' + bar.n);
  rep.line('end: four buttons, one of them gold; none under 48 by 48 px or closer than 8 px; no text under 14 px', bar.gold === 0 && bar.small === 0 && bar.near === 0 && bar.text === 0 && bar.keyed === 0, bar.gold + ', ' + bar.small + ', ' + bar.near + ', ' + bar.text);

  // ---- the menu ----
  {
    // nothing stored: the menu opens with two players, and what is chosen here is what a reload must show
    const { page, context } = await open({ fresh: true });
    const faces = () => page.evaluate(() => ['seat-2', 'seat-3', 'seat-4', 'set-mode', 'set-events', 'set-silent'].map((id) => document.querySelector('#' + id + ' .face').textContent));
    const first = await faces(); let changed = 0;
    for (const id of ['seat-2', 'seat-3', 'seat-4', 'set-mode', 'set-events', 'set-silent']) { await page.click('#' + id); }
    const clicked = await faces(); clicked.forEach((t, i) => { if (t !== first[i]) changed += 1; });
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('bidchallenge_prefs')));
    await page.reload(); await page.waitForTimeout(400);
    const after = await faces();
    await focusNowhere(page); let keyed = 0;
    for (const k of ['2', '3', '4', 't', 'a', 's']) await page.keyboard.press(k);
    const byKey = await faces(); byKey.forEach((t, i) => { if (t !== after[i]) keyed += 1; });
    rep.line('menu: each of the six buttons changes its value at a click, and the choice is there after a reload', changed === 6 && JSON.stringify(after) === JSON.stringify(clicked) && stored.seats.join() === 'human,ai,ai,ai' && stored.mode === 'bulk' && stored.events === false && stored.silent === false,
      changed + ' of 6; ' + clicked.join(' | '));
    rep.line('menu: the keys 2 3 4 T A S change the same six values', keyed === 6, keyed + ' of 6');
    // Enter on the rules button opens the rules, and starts nothing
    await page.focus('#rules-btn'); await page.keyboard.press('Enter'); await page.waitForTimeout(100);
    const onRules = [await card(page), await state(page)];
    await page.keyboard.press('Escape'); await page.waitForTimeout(100);
    const back = [await card(page), await state(page)];
    await focusNowhere(page); await page.keyboard.press('h'); await page.waitForTimeout(100);
    const byH = await card(page); await page.click('#r-close'); await page.waitForTimeout(100);
    const closed = await card(page);
    await focusNowhere(page); await page.keyboard.press('Enter'); await page.waitForTimeout(100);
    const started = await state(page);
    rep.line('menu: Enter on "Règles du jeu" opens the rules and starts nothing; Escape and the gold button close them; H opens them too', onRules.join() === 'rules,menu' && back.join() === 'title,menu' && byH === 'rules' && closed === 'title',
      onRules.join(' ') + '; ' + back.join(' ') + '; ' + byH + '; ' + closed);
    rep.line('menu: Enter with nothing focused starts a game', started !== 'menu', started);
    await context.close();
  }

  // ---- the card that hands the screen over ----
  {
    const { page, context } = await open({});
    await focusNowhere(page); await page.keyboard.press('Enter'); await page.waitForTimeout(60);
    const who = () => page.evaluate(() => [window.MathArcadeShell.currentCard(), document.querySelector('[data-card-heading]').textContent, document.getElementById('h-turn').textContent, window.__bidChallenge.bidder]);
    const first = await who();
    const centre = async () => { const b = await page.locator('#h-go').boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };
    await centre(); await page.keyboard.press('Enter'); await page.waitForTimeout(80);
    const held = await state(page);
    await page.waitForTimeout(600); await centre(); await page.waitForTimeout(100);
    const playing = [await state(page), await card(page), await page.evaluate(() => document.activeElement === document.body), await page.evaluate(() => document.getElementById('endbar').hidden)];
    // the first player bids with the keyboard and confirms: the card for the second player comes up over the board
    await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter'); await page.waitForTimeout(60);
    const second = await who();
    await centre(); await page.keyboard.press('Enter'); await page.keyboard.press(' '); await page.waitForTimeout(80);
    const held2 = await state(page);
    // the rules over a hand-off card, and back to it
    await page.keyboard.press('h'); await page.waitForTimeout(100); const rules = await card(page);
    await page.waitForTimeout(500); await page.keyboard.press('Escape'); await page.waitForTimeout(100); const under = await who();
    const chooser = await page.evaluate(() => getComputedStyle(document.querySelector('.card .lang')).display);
    await page.waitForTimeout(600); await page.keyboard.press('Enter'); await page.waitForTimeout(100);
    const playing2 = [await state(page), await page.evaluate(() => window.__bidChallenge.bidder)];
    rep.line('hand-off: the card is headed by the name of the player it waits for', first[0] === 'handoff' && first[1] === 'Joueur 1' && first[2].includes('Joueur 1') && second[0] === 'handoff' && second[1] === 'Joueur 2' && second[2].includes('Joueur 2'),
      first[1] + ', then ' + second[1]);
    rep.line('hand-off: the card takes no tap or key press in its first moment (it was meant for the board), and takes one 0.7 s later', held === 'handoff' && held2 === 'handoff' && playing[0] === 'playing' && playing2.join() === 'playing,1',
      held + ', ' + held2 + '; later: ' + playing[0] + ', ' + playing2[0]);
    rep.line('play: no card, no bar, and the keys go to the board', playing[1] === null && playing[2] === true && playing[3] === true, playing.slice(1).join(' '));
    rep.line('rules: H opens them over a hand-off card, Escape brings that card back, with no language chooser on either', rules === 'rules' && under[0] === 'handoff' && under[1] === 'Joueur 2' && chooser === 'none', rules + ', ' + under[0] + ' ' + under[1] + ', chooser ' + chooser);
    await context.close();
  }

  // ---- the end of a game ----
  {
    // a first game sets a record without beating one: no tag
    const { page, context } = await open({ storage: prefs(SOLO) });
    await focusNowhere(page); await page.keyboard.press('Enter'); await finish(page);
    await page.keyboard.press('Enter'); await page.waitForTimeout(80);
    const held = await page.evaluate(() => [window.__bidChallenge.state, window.__bidChallenge.model === window.__played]);
    const firstGame = await page.evaluate(measureBar);
    const best1 = await page.evaluate(() => Number(localStorage.getItem('bidchallenge_best')));
    await page.click('#e-toggle'); const details = await page.evaluate(measureBar); await page.click('#e-toggle');
    await page.waitForTimeout(600); await focusNowhere(page); await page.keyboard.press('Enter'); await page.waitForTimeout(100);
    const again = await page.evaluate(() => [window.__bidChallenge.state, window.__bidChallenge.model === window.__played, document.getElementById('endbar').hidden]);
    await finish(page); await page.waitForTimeout(600); await page.keyboard.press('r'); await page.waitForTimeout(100);
    const byR = await page.evaluate(() => window.__bidChallenge.model !== window.__played);
    rep.line('end: Enter in the first moment does not start the next game; later Enter does, and R does', held.join() === 'game_over,true' && again[0] !== 'game_over' && again[1] === false && again[2] === true && byR, held.join(' ') + '; ' + again.join(' ') + '; ' + byR);
    rep.line('end: "Détail des points" shows the table and becomes "Image des stations"', firstGame.toggle === 'Détail des points' && details.toggle === 'Image des stations', firstGame.toggle + ' / ' + details.toggle);
    await context.close();
    // a record above 0, beaten: the tag is on the bar, and the menu that follows raises no burst
    const o = await open({ storage: Object.assign(prefs(SOLO), { bidchallenge_best: '1' }) });
    await focusNowhere(o.page); await o.page.keyboard.press('Enter'); await finish(o.page); await o.page.waitForTimeout(100);
    const record = await o.page.evaluate(measureBar);
    await o.page.click('#e-menu'); await o.page.waitForTimeout(350);
    const menu = await o.page.evaluate(() => [window.MathArcadeShell.currentCard(), !!document.querySelector('.arcade-confetti'), document.getElementById('m-best').hidden, document.getElementById('m-best').textContent]);
    rep.line('record: no tag after a first game; the tag is on the bar when a record is beaten', best1 > 0 && firstGame.tag === false && record.tag === true, 'first game ' + best1 + ' points, tag ' + firstGame.tag + '; then tag ' + record.tag);
    rep.line('record: "Menu" brings the menu back with the record on it, and without the burst of an end card', menu[0] === 'title' && menu[1] === false && menu[2] === false && /\d/.test(menu[3]), menu.join(' | '));
    await o.context.close();
  }

  // ---- language ----
  {
    const { page, context } = await open({});
    await page.evaluate(() => { window.__same = true; });
    const read = () => page.evaluate(() => [document.documentElement.lang, document.title, document.querySelector('#seat-3 .face').textContent, document.querySelector('[data-card-heading]').textContent.trim(), window.__same === true]);
    const fr = await read();
    await page.click('.lang [data-lang="en"]'); await page.waitForTimeout(150); const en = await read();
    await page.click('.lang [data-lang="es"]'); await page.waitForTimeout(150); const es = await read();
    // the board follows: a game started now names its players in Spanish
    await focusNowhere(page); await page.keyboard.press('Enter'); await page.waitForTimeout(100);
    const player = await page.evaluate(() => window.__bidChallenge.model.players[0].name + ' / ' + window.__bidChallenge.model.current.name);
    rep.line('language: chosen on the menu, it changes the menu, the tab and the board at once, without a reload', fr[1] === NAME.fr && en[1] === NAME.en && es[1] === NAME.es && new Set([fr[2], en[2], es[2]]).size === 3 && es[4] === true && /^Jugador 1 /.test(player),
      [fr[2], en[2], es[2]].join(' | ') + '; ' + player);
    await context.close();
  }

  // ---- French says "tu" ----
  {
    const { page, context } = await open({});
    let text = await page.evaluate(() => document.querySelector('.card').innerText);
    await go(page, 'rules'); text += ' ' + await page.evaluate(() => document.querySelector('.card').innerText);
    await page.keyboard.press('Escape'); await go(page, 'handoff'); text += ' ' + await page.evaluate(() => document.querySelector('.card').innerText);
    await finish(page); text += ' ' + await page.evaluate(() => document.getElementById('endbar').innerText);
    const vous = text.match(/\b(vous|votre|vos)\b|\b(?!chez\b|assez\b|nez\b)\p{L}+ez\b/giu) || [];
    rep.line('French: no "vous" on the menu, the rules, the hand-off card or the bar', vous.length === 0 && /\bChoisis\b/.test(text) && /\btes\b/.test(text), vous.length + ' in ' + text.split(/\s+/).length + ' words');
    await context.close();
  }

  rep.line('page errors in all of the above', errors.length === 0, errors.length ? errors.slice(0, 3).join(' | ') : 0);
  Array.from(ex).slice(0, 24).forEach((x) => rep.note(x));
  await browser.close(); await srv.close();
  rep.end();
})();
