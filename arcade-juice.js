// Math Arcade — shared feedback layer for game pages.
//
// Pairs with arcade-polish.css. Nothing here knows about a specific game:
//
//   - MathArcadeMotion.shake   multiplier games apply to canvas screen shake
//                              (1 normally, 0.25 when the player asks the
//                              system for reduced motion)
//   - HUD values bump when they go up and shudder when they go down
//   - a new best score gets a tag and one burst of confetti on the
//     game-over card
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

  function replay(el, cls) {
    el.classList.remove('arcade-bump', 'arcade-hit');
    void el.offsetWidth; // restart the animation
    el.classList.add(cls);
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
    replay(el, now > prev.value ? 'arcade-bump' : 'arcade-hit');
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
  // game-over card appears, so a tie or a first zero never celebrates.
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
    return Object.keys(now).some((key) => now[key] > (bestAtStart[key] || 0));
  }

  const CONFETTI = ['#ffd24d', '#ff5c7c', '#5cd97a', '#7ad1ff', '#ff8a3d', '#fff4dc'];

  function confetti() {
    if (motion.reduced) return;
    const box = document.createElement('div');
    box.className = 'arcade-confetti';
    box.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 46; i++) {
      const piece = document.createElement('i');
      const angle = Math.random() * Math.PI * 2;
      const reach = 120 + Math.random() * 300;
      piece.style.setProperty('--dx', Math.round(Math.cos(angle) * reach) + 'px');
      piece.style.setProperty('--dy', Math.round(Math.sin(angle) * reach * 0.7 - 140) + 'px');
      piece.style.setProperty('--spin', Math.round((Math.random() - 0.5) * 1080) + 'deg');
      piece.style.background = CONFETTI[i % CONFETTI.length];
      piece.style.animationDelay = Math.round(Math.random() * 140) + 'ms';
      if (i % 3 === 0) piece.style.borderRadius = '50%';
      box.appendChild(piece);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 1900);
  }

  function celebrateBest() {
    const chip = document.querySelector('.overlay:not(.hidden) .stat-chip.hi');
    if (chip && !chip.querySelector('.arcade-best-tag')) {
      chip.classList.add('arcade-new-best');
      const tag = document.createElement('span');
      tag.className = 'arcade-best-tag';
      const i18n = window.MathArcadeI18n;
      tag.textContent = i18n && i18n.t ? i18n.t('NEW BEST!') : 'NEW BEST!';
      chip.appendChild(tag);
    }
    confetti();
    const audio = window.MathArcadeAudio;
    if (audio && audio.levelClear) setTimeout(() => audio.levelClear(), 450);
  }

  function watchRuns() {
    const shell = window.MathArcadeShell;
    if (!shell || !shell.watchChrome || !shell.isGamePage()) return;
    let wasVisible = true;
    shell.watchChrome((visible) => {
      if (visible === wasVisible) return;
      wasVisible = visible;
      if (!visible) {
        bestAtStart = readBests();
      } else if (beatBest()) {
        bestAtStart = readBests();
        // Let the game finish writing its game-over card first.
        setTimeout(celebrateBest, 60);
      }
    });
  }

  function init() {
    watchHud();
    watchRuns();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
