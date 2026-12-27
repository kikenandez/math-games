// Math Arcade — shared feedback layer for game pages.
//
// Pairs with arcade-polish.css, and with arcade-system.css on a page of the design
// system. Nothing here knows about a specific game:
//
//   - MathArcadeMotion.shake   multiplier games apply to canvas screen shake
//                              (1 normally, 0.25 when the player asks the
//                              system for reduced motion)
//   - a HUD value pops once when it changes, up or down alike
//   - the dim behind a card fades in when the card follows an event in play;
//     the card itself never moves
//   - beating a stored best above 0 puts a tag on the game-over card and
//     one burst of confetti behind it
(function () {
  const media = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const motion = { reduced: !!(media && media.matches), shake: 1 };
  function syncMotion() {
    motion.reduced = !!(media && media.matches);
    motion.shake = motion.reduced ? 0.25 : 1;
  }
  syncMotion();
  if (media && media.addEventListener) media.addEventListener('change', syncMotion);
  window.MathArcadeMotion = motion;

  // --- HUD value feedback ----------------------------------------------------
  // Values that tick on their own (clocks, speed read-outs) are left alone:
  // feedback is for things the player caused.
  const HUD_VALUES = '#hud .val, .badge .val';
  const TICKING = /time|timer|clock|speed|countdown/i;
  const lastSeen = new WeakMap();

  function numberIn(el) {
    const m = (el.textContent || '').replace(/[\s,]/g, '').match(/-?\d+(\.\d+)?/);
    return m ? parseFloat(m[0]) : null;
  }

  function isTicking(el) {
    const badge = el.closest('.badge');
    return TICKING.test(el.id + ' ' + el.className + ' ' + (badge ? badge.className : ''));
  }

  function pop(el) {
    el.classList.remove('arcade-bump');
    void el.offsetWidth; // restart the animation
    el.classList.add('arcade-bump');
  }

  function onHudChange(el) {
    const now = numberIn(el);
    const prev = lastSeen.get(el);
    if (prev && now === prev.value) return; // rewritten with the same value
    lastSeen.set(el, { value: now, at: performance.now() });
    if (now === null || !prev || prev.value === null) return;
    if (isTicking(el)) return;
    // A value that changes many times a second is draining, not reacting.
    if (performance.now() - prev.at < 180) return;
    if (motion.reduced) return;
    pop(el);
  }

  function watchHud() {
    document.querySelectorAll(HUD_VALUES).forEach((el) => {
      lastSeen.set(el, { value: numberIn(el), at: performance.now() });
    });
    const observer = new MutationObserver((records) => {
      const touched = new Set();
      records.forEach((r) => {
        const node = r.target.nodeType === 1 ? r.target : r.target.parentElement;
        const el = node && node.closest ? node.closest(HUD_VALUES) : null;
        if (el) touched.add(el);
      });
      touched.forEach(onHudChange);
    });
    const hud = document.getElementById('hud') || document.body;
    observer.observe(hud, { childList: true, characterData: true, subtree: true });
  }

  // --- New best --------------------------------------------------------------
  // Games store their best score in localStorage under a key containing "best".
  // Snapshot those when a run starts (the overlay hides) and compare when the
  // game-over card appears. Only a stored best above 0 can be beaten: a first
  // run, or a tie, ends without a celebration.
  let bestAtStart = null;

  function readBests() {
    const out = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!/best/i.test(key)) continue;
        const n = parseFloat(localStorage.getItem(key));
        if (isFinite(n)) out[key] = n;
      }
    } catch (e) { /* storage unavailable */ }
    return out;
  }

  function beatBest() {
    if (!bestAtStart) return false;
    const now = readBests();
    return Object.keys(now).some((key) => bestAtStart[key] > 0 && now[key] > bestAtStart[key]);
  }

  const CONFETTI = ['#ffd24d', '#ff5c7c', '#5cd97a', '#7ad1ff', '#ff8a3d', '#fff4dc'];

  const DIM_MS = 200;
  const BURST_MS = 1300;

  // The burst starts when the dim has finished fading and is the overlay's
  // first child, so every piece is drawn above the dim and under the card.
  function confetti(overlay) {
    if (motion.reduced || !overlay || overlay.classList.contains('hidden')) return;
    const box = document.createElement('div');
    box.className = 'arcade-confetti';
    box.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 46; i++) {
      const piece = document.createElement('i');
      const angle = Math.random() * Math.PI * 2;
      const reach = 200 + Math.random() * 320;
      piece.style.setProperty('--dx', Math.round(Math.cos(angle) * reach) + 'px');
      piece.style.setProperty('--dy', Math.round(Math.sin(angle) * reach * 0.7 - 140) + 'px');
      piece.style.setProperty('--spin', Math.round((Math.random() - 0.5) * 1080) + 'deg');
      piece.style.background = CONFETTI[i % CONFETTI.length];
      piece.style.animationDelay = Math.round(Math.random() * 80) + 'ms';
      if (i % 3 === 0) piece.style.borderRadius = '50%';
      box.appendChild(piece);
    }
    overlay.insertBefore(box, overlay.firstChild);
    setTimeout(() => box.remove(), BURST_MS);
  }

  // The tag is written before the card's first frame and does not move.
  function tagBest(overlay) {
    // A card of the design system carries its tag in its own HTML, hidden until earned.
    const own = overlay.querySelector('[data-best-tag]');
    if (own) { own.hidden = false; return; }
    const chip = overlay.querySelector('.stat-chip.hi');
    if (!chip || chip.querySelector('.arcade-best-tag')) return;
    chip.classList.add('arcade-new-best');
    const tag = document.createElement('span');
    tag.className = 'arcade-best-tag';
    const i18n = window.MathArcadeI18n;
    tag.textContent = i18n && i18n.t ? i18n.t('NEW BEST!') : 'NEW BEST!';
    chip.appendChild(tag);
  }

  function celebrateBest() {
    const overlay = document.querySelector('.overlay:not(.hidden)');
    if (!overlay) return;
    tagBest(overlay);
    setTimeout(() => confetti(overlay), DIM_MS);
    const audio = window.MathArcadeAudio;
    if (audio && audio.levelClear) setTimeout(() => audio.levelClear(), 450);
  }

  // --- The dim behind a card -------------------------------------------------
  // Each game paints its dim as the overlay's own background, so fading the
  // overlay would fade the card with it. Move that background to a layer of
  // its own (see arcade-polish.css). An overlay that scrolls keeps its
  // background, and so has no fade.
  function splitDims() {
    // A page on the design system paints its dim on a layer of its own already (arcade-system.css).
    if (document.documentElement.hasAttribute('data-system')) return;
    document.querySelectorAll('.overlay').forEach((overlay) => {
      const cs = getComputedStyle(overlay);
      if (cs.overflowY !== 'visible') return;
      overlay.style.setProperty('--arcade-dim-color', cs.backgroundColor);
      overlay.style.setProperty('--arcade-dim-image', cs.backgroundImage);
      overlay.classList.add('arcade-dim');
    });
  }

  function watchRuns() {
    const shell = window.MathArcadeShell;
    if (!shell || !shell.watchChrome || !shell.isGamePage()) return;
    // On a page of the design system a record is celebrated on the end card only: a card that comes up between
    // two turns or two levels, or the menu a game returns to, is not the end of a run.
    const onEndCard = () => !(shell.isSystemPage && shell.isSystemPage()) || shell.currentCard() === 'end';
    let wasVisible = true;
    shell.watchChrome((visible) => {
      if (visible === wasVisible) return;
      wasVisible = visible;
      if (!visible) {
        bestAtStart = readBests();
        document.documentElement.classList.add('arcade-played');
      } else if (onEndCard() && beatBest()) {
        bestAtStart = readBests();
        // The observer runs after the game's own task, so the game-over card
        // is already written: the tag is there in the card's first frame.
        celebrateBest();
      }
    });
  }

  function init() {
    splitDims();
    watchHud();
    watchRuns();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
