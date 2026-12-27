'use strict';
// C4, the lines about cards, the dim, HUD numbers and "new best", on game pages.
//   node test/craft/cards.js [game-folder ...]      default: Tape-lettre, Les tours, La grenouille
// The served game.js gets one extra line that exposes its own gameOver() and state, so a run can be ended
// by the game's own code with a chosen score (the bee keeps its score per player in `session`, so that is
// exposed too when the game has one). Nothing else of the page is changed.
const lib = require('./lib');
const NO_BEST = ['balancescale-html5'];
// The record's storage key is the one the registry gives (Les taupes keeps `mathwhack_best`, not its folder's name).
const REGISTRY = require('fs').readFileSync(require('path').join(__dirname, '..', '..', 'games-registry.js'), 'utf8');
function bestKey(game) {
  const m = REGISTRY.match(new RegExp("url: '" + game + "/index\\.html',\\s*bestKey: '([^']+)'"));
  if (!m) throw new Error('no bestKey in the registry for ' + game);
  return m[1];
}
const DEFAULT = ['letterwhack-html5', 'mathtd-html5', 'mathfrogger-html5'];
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const games = args.length ? args : DEFAULT;
// the gold button of the card that is showing: a card of the design system marks it, an older card calls it .big-btn
const PRIMARY = '.overlay:not(.hidden) section:not([hidden]) [data-primary], .overlay:not(.hidden) .big-btn';
// The gold button starts the run. A game that shows a card of its own before each level (Les parachutistes)
// starts the level on that card's gold button.
async function startRun(page, wait) {
  await page.click(PRIMARY); await page.mouse.move(4, 4); await page.waitForTimeout(wait);
  if (await page.evaluate(() => !!document.querySelector('.overlay:not(.hidden) [data-card="brief"]:not([hidden])'))) { await page.click('[data-card="brief"] [data-primary]'); await page.mouse.move(4, 4); await page.waitForTimeout(wait); }
}

const expose = async (page) => {
  await page.route('**/game.js', async (route) => {
    const res = await route.fetch(); const body = await res.text(); const at = body.lastIndexOf('})();');
    await route.fulfill({ response: res, body: body.slice(0, at) + ';window.__craft = { gameOver: function (r) { return (typeof gameOver === "function" ? gameOver : wonAll)(r); }, state: state, session: (typeof session !== "undefined" ? session : null) };\n' + body.slice(at) });
  });
  // The state of the title card in its first painted frame.
  await page.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => requestAnimationFrame(() => { window.__craftFirst = window.__craftSnap && window.__craftSnap(); }));
    window.__craftSnap = () => {
      const o = document.querySelector('.overlay:not(.hidden)'); if (!o) return null;
      const card = o.querySelector('.card'); const btn = Array.from(o.querySelectorAll('[data-primary], .big-btn')).find((b) => b.getBoundingClientRect().width > 0);
      const box = (e) => { if (!e) return ''; const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map((v) => Math.round(v * 10) / 10).join(','); };
      const anims = document.getAnimations().filter((a) => a.effect && a.effect.target && a.playState !== 'finished');
      const inCard = anims.filter((a) => card && card.contains(a.effect.target));
      const dim = anims.filter((a) => a.effect.target === o);
      const props = (a) => Array.from(new Set(a.effect.getKeyframes().flatMap((k) => Object.keys(k)))).filter((k) => !['offset', 'easing', 'composite', 'computedOffset'].includes(k));
      const tags = o.querySelectorAll('.arcade-best-tag, [data-best-tag]:not([hidden])'); const tag = tags[0];
      return {
        card: box(card), btn: box(btn), inCard: inCard.map((a) => (a.animationName || 'transition ' + (a.transitionProperty || '')) + ' on ' + (a.effect.target.className || a.effect.target.tagName)),
        dim: dim.map((a) => ({ name: a.animationName, pseudo: a.effect.pseudoElement, ms: a.effect.getTiming().duration, props: props(a) })),
        dimOpacity: getComputedStyle(o, '::before').opacity,
        tags: tags.length, tagAnims: tag ? tag.getAnimations().length : 0,
        confetti: document.querySelectorAll('.arcade-confetti').length, pieces: document.querySelectorAll('.arcade-confetti i').length,
        all: anims.length,
      };
    };
  });
};

async function endRun(page, score) {
  // gameOver() and one frame, in one task chain: the snapshot is the card's first painted frame.
  return page.evaluate((s) => new Promise((resolve) => {
    window.__craft.state.score = s; if (window.__craft.session) window.__craft.session.players[0].score = s; window.__craft.gameOver('fin');
    requestAnimationFrame(() => resolve(window.__craftSnap()));
  }), score);
}

(async () => {
  const rep = lib.reporter('C4');
  const srv = await lib.serve(); const browser = await lib.launch();
  for (const game of games) {
    // a game that keeps no record has no key in the registry: a key of its own name is stored, and must change nothing
    const key = NO_BEST.includes(game) ? game.replace('-html5', '') + '_best' : bestKey(game);
    for (const reduced of [false, true]) {
      const tag = game + (reduced ? ' reduced motion' : '') + ': ';
      // --- first run, no stored best ---
      let { page, context } = await lib.open(browser, srv.url + game + '/', { width: 1280, height: 800, lang: 'fr', reducedMotion: reduced, before: expose, settle: 1000 });
      const first = await page.evaluate(() => window.__craftFirst); const later = await page.evaluate(() => window.__craftSnap());
      rep.line(tag + 'title card at load: animations on the card, the dim, anywhere', first && first.inCard.length === 0 && first.dim.length === 0 && first.all === 0, first ? first.inCard.length + ', ' + first.dim.length + ', ' + first.all : 'no card');
      rep.line(tag + 'title card and its button: same box in the first frame and 1 s later', first && first.card === later.card && first.btn === later.btn, first && first.card === later.card && first.btn === later.btn ? '0 px' : (first && first.card) + ' -> ' + later.card + '; ' + (first && first.btn) + ' -> ' + later.btn);
      await startRun(page, 300);
      const playing = await page.evaluate(() => !document.querySelector('.overlay:not(.hidden)'));
      if (!playing) { rep.line(tag + 'the run starts on the primary button', false, 'overlay still shown'); await context.close(); continue; }
      // --- HUD number ---
      const hud = await page.evaluate(async () => {
        const wait = (ms) => new Promise((r) => setTimeout(r, ms));
        const el = Array.from(document.querySelectorAll('#hud .val, .badge .val')).find((e) => /^\d+$/.test(e.textContent.trim()) && !/time|timer|clock|speed|countdown/i.test(e.id + ' ' + e.className + ' ' + ((e.closest('.badge') || {}).className || '')));
        if (!el) return null;
        const read = () => el.getAnimations().map((a) => ({ name: a.animationName, ms: a.effect.getTiming().duration, props: Array.from(new Set(a.effect.getKeyframes().flatMap((k) => Object.keys(k)))).filter((k) => !['offset', 'easing', 'composite', 'computedOffset'].includes(k)) }));
        const base = parseInt(el.textContent, 10);
        await wait(250); el.textContent = String(base + 5); await wait(30); const up = read();
        await wait(450); el.textContent = String(base + 2); await wait(30); const down = read();
        await wait(450); el.textContent = String(base);
        return { id: el.id, up, down };
      });
      if (!hud) rep.line(tag + 'HUD number found', false, 'none');
      else if (reduced) rep.line(tag + 'HUD number: animations on a change', hud.up.length === 0 && hud.down.length === 0, hud.up.length + ' up, ' + hud.down.length + ' down');
      else {
        const one = (l) => l.length === 1 && l[0].ms === 340 && l[0].props.join() === 'transform';
        rep.line(tag + 'HUD number (#' + hud.id + '): one 340 ms transform pop, the same up and down', one(hud.up) && one(hud.down) && hud.up[0].name === hud.down[0].name,
          JSON.stringify(hud.up.map((a) => a.name + ' ' + a.ms + ' ' + a.props)) + ' / ' + JSON.stringify(hud.down.map((a) => a.name + ' ' + a.ms + ' ' + a.props)));
      }
      // --- end of a first run: stored best was 0 ---
      await page.waitForTimeout(500);
      let f = await endRun(page, 40);
      await page.waitForTimeout(700); let mid = await page.evaluate(() => window.__craftSnap());
      rep.line(tag + 'first run ends (stored best 0): tags, confetti', f.tags === 0 && mid.tags === 0 && mid.confetti === 0, mid.tags + ', ' + mid.confetti);
      const dimOk = reduced ? (f.dim.length === 0 && f.dimOpacity === mid.dimOpacity && parseFloat(f.dimOpacity) > 0.5) : (f.dim.length === 1 && f.dim[0].pseudo === '::before' && f.dim[0].ms === 200 && f.dim[0].props.join() === 'opacity');
      rep.line(tag + (reduced ? 'dim at its final opacity in the first frame, no animation' : 'dim after play: opacity only, 200 ms'), dimOk, JSON.stringify(f.dim) + ' opacity ' + f.dimOpacity);
      rep.line(tag + 'end card: animations inside the card', f.inCard.length === 0 && mid.inCard.length === 0, f.inCard.concat(mid.inCard).join(' ') || '0');
      rep.line(tag + 'end card and its button: same box in the first frame and later', f.card === mid.card && f.btn === mid.btn, f.card === mid.card && f.btn === mid.btn ? '0 px' : f.card + ' -> ' + mid.card);
      await context.close();
      // --- a stored best above 0 is beaten ---
      ({ page, context } = await lib.open(browser, srv.url + game + '/', { width: 1280, height: 800, lang: 'fr', reducedMotion: reduced, before: expose, settle: 600, storage: { [key]: '50' } }));
      await startRun(page, 400);
      const t0 = Date.now(); f = await endRun(page, 80);
      const early = await page.evaluate(() => window.__craftSnap()); const tEarly = Date.now() - t0;
      await page.waitForTimeout(Math.max(0, 600 - (Date.now() - t0)));
      mid = await page.evaluate(() => {
        const s = window.__craftSnap(); const o = document.querySelector('.overlay:not(.hidden)'); const btn = Array.from(o.querySelectorAll('[data-primary], .big-btn')).find((b) => b.getBoundingClientRect().width > 0); const r = btn.getBoundingClientRect();
        const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); const box = document.querySelector('.arcade-confetti'); const card = o.querySelector('.card');
        s.hit = !!hit && (hit === btn || btn.contains(hit));
        s.under = !!box && box.parentElement === o && !!(box.compareDocumentPosition(card) & Node.DOCUMENT_POSITION_FOLLOWING) && getComputedStyle(box).zIndex === 'auto' && getComputedStyle(card).position !== 'static';
        s.burstProps = Array.from(new Set(Array.from(document.querySelectorAll('.arcade-confetti i')).flatMap((i) => i.getAnimations()).flatMap((a) => a.effect.getKeyframes().flatMap((k) => Object.keys(k))))).filter((k) => !['offset', 'easing', 'composite', 'computedOffset'].includes(k)).sort().join(',');
        return s;
      });
      await page.waitForTimeout(Math.max(0, 1560 - (Date.now() - t0)));
      const end = await page.evaluate(() => window.__craftSnap());
      // La balance keeps a count of levels solved and no record: its all-solved card has no tag and no burst
      if (NO_BEST.includes(game)) rep.line(tag + 'this game keeps no record: no tag and no burst on its last card', f.tags === 0 && f.confetti === 0 && early.confetti === 0 && mid.confetti === 0 && end.confetti === 0, f.tags + ' tag, ' + (f.confetti + early.confetti + mid.confetti + end.confetti) + ' bursts');
      else rep.line(tag + 'best beaten (50 to 80): the tag is in the first frame and does not move', f.tags === 1 && f.tagAnims === 0 && mid.tagAnims === 0, f.tags + ' tag, ' + f.tagAnims + ' animations');
      rep.line(tag + 'end card with the tag: same box in the first frame and later, no animation inside', f.card === mid.card && f.btn === mid.btn && f.inCard.length === 0 && mid.inCard.length === 0, f.card === mid.card ? '0 px' : f.card + ' -> ' + mid.card);
      if (NO_BEST.includes(game)) { /* said above */ }
      else if (reduced) rep.line(tag + 'confetti nodes at any time', f.pieces === 0 && mid.pieces === 0 && end.pieces === 0 && mid.all === 0, '0');
      else {
        rep.line(tag + 'burst: none before 200 ms, one at 600 ms, gone by 1500 ms', f.confetti === 0 && (tEarly >= 200 || early.confetti === 0) && mid.confetti === 1 && end.confetti === 0, f.confetti + ' at the first frame, ' + early.confetti + ' at ' + tEarly + ' ms, ' + mid.confetti + ' at 600 ms, ' + end.confetti + ' at 1560 ms');
        rep.line(tag + 'burst under the card: the button is hit at its centre, the burst precedes the card', mid.hit && mid.under, 'hit ' + mid.hit + ', under ' + mid.under);
        rep.line(tag + 'burst animates transform and opacity only', mid.burstProps === 'opacity,transform', mid.burstProps);
      }
      await context.close();
    }
  }
  await browser.close(); await srv.close(); rep.end();
})().catch((e) => { console.error(e); process.exit(1); });
