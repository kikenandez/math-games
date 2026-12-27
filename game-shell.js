(function () {
  function createCanvasStage(canvas, ctx, options) {
    const cfg = options || {};
    const maxDpr = cfg.maxDpr || 2;
    let width = 0;
    let height = 0;
    let dpr = 1;

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, maxDpr);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (typeof cfg.onResize === 'function') {
        cfg.onResize({ width, height, dpr });
      }
    }

    window.addEventListener('resize', resize);
    resize();

    return {
      resize,
      get width() { return width; },
      get height() { return height; },
      get dpr() { return dpr; }
    };
  }

  // ---------------------------------------------------------------------------
  // Shared page chrome for game pages.
  //
  // A game page is any page with a <canvas id="game">. On such pages the shared
  // floating controls (hub link, sound toggle, language switcher) are shown only
  // while an .overlay (title / briefing / game-over card) is visible, so they can
  // never sit on top of on-screen controls or be tapped by accident mid-run.
  // Pages without any .overlay keep the controls always visible.
  //
  // A page on the design system (data-system on <html>) has no floating
  // controls: its back link, sound button and language chooser are inside the
  // card, in the page's own HTML (see the end of this file).
  // ---------------------------------------------------------------------------
  function isGamePage() {
    return !!document.querySelector('canvas#game');
  }

  function overlayVisible() {
    const overlays = document.querySelectorAll('.overlay');
    if (!overlays.length) return true;
    return Array.from(overlays).some((o) => !o.classList.contains('hidden'));
  }

  function chromeVisible() {
    return !isGamePage() || overlayVisible();
  }

  const watchers = [];
  let observing = false;

  function notify() {
    const visible = chromeVisible();
    watchers.forEach((cb) => {
      try { cb(visible); } catch (e) { /* ignore */ }
    });
  }

  function watchChrome(cb) {
    watchers.push(cb);
    cb(chromeVisible());
    if (!observing && document.body) {
      observing = true;
      // Overlays are shown/hidden by toggling a class, so one attribute observer
      // is enough to track every title / game-over transition.
      const observer = new MutationObserver(notify);
      observer.observe(document.body, { attributes: true, attributeFilter: ['class'], subtree: true });
    }
  }

  function hubUrl() {
    const url = new URL('../index.html', window.location.href);
    const lang = localStorage.getItem('mathArcadeLang');
    if (lang && lang !== 'en') url.searchParams.set('lang', lang);
    return url.href;
  }

  function addHubLink() {
    if (!isGamePage() || document.querySelector('.hub-link')) return;
    const style = document.createElement('style');
    style.textContent =
      '.hub-link{position:fixed;left:14px;bottom:14px;z-index:9999;display:inline-flex;align-items:center;gap:6px;' +
      'padding:7px 14px 8px 11px;background:rgba(5,6,20,.78);border:2px solid rgba(255,244,220,.75);border-radius:999px;' +
      'box-shadow:0 4px 0 rgba(0,0,0,.45);color:#fff4dc;text-decoration:none;font-family:"Lilita One",Fredoka,Arial,sans-serif;' +
      'font-size:13px;letter-spacing:.08em;line-height:1;transition:transform .1s,box-shadow .1s}' +
      '.hub-link .arrow{font-size:11px;color:#ffd24d}' +
      '.hub-link:hover{transform:translateY(-1px);box-shadow:0 5px 0 rgba(0,0,0,.45)}' +
      '.hub-link:active{transform:translateY(2px);box-shadow:0 2px 0 rgba(0,0,0,.45)}' +
      '.hub-link:focus-visible{outline:2px solid #7ad1ff;outline-offset:2px}';
    document.head.appendChild(style);

    const link = document.createElement('a');
    link.className = 'hub-link';
    link.href = hubUrl();
    link.setAttribute('aria-label', 'Back to Arcade');
    link.title = 'Back to Arcade';
    const arrow = document.createElement('span');
    arrow.className = 'arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '◀';
    const label = document.createElement('span');
    label.textContent = 'ARCADE';
    link.appendChild(arrow);
    link.appendChild(label);
    document.body.appendChild(link);

    watchChrome((visible) => {
      const display = visible ? '' : 'none';
      if (link.style.display !== display) link.style.display = display;
    });
  }

  // ---------------------------------------------------------------------------
  // The card of a page on the design system (data-system on <html>).
  //
  // One .card inside the .overlay holds the chrome row (back link, sound,
  // language), the emblem and a heading; under them one [data-card] part shows
  // at a time: title, end, pause, settings. The card never moves; showing one
  // puts focus on its gold button, and everything marked [data-play] (the HUD)
  // cannot be reached while a card is up. Escape presses the gold button of a
  // part marked data-escape (pause, settings).
  // ---------------------------------------------------------------------------
  function isSystemPage() {
    return document.documentElement.hasAttribute('data-system');
  }

  const i18n = () => window.MathArcadeI18n;
  const text = (key, vars) => { const t = i18n(); return t && t.s ? t.s(key, vars) : key; };
  const escapeHtml = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  function overlay() { return document.querySelector('.overlay'); }
  function part(name) { const o = overlay(); return o ? o.querySelector('[data-card="' + name + '"]') : null; }
  function currentCard() {
    const o = overlay();
    if (!o || o.classList.contains('hidden')) return null;
    const shown = o.querySelector('[data-card]:not([hidden])');
    return shown ? shown.getAttribute('data-card') : null;
  }

  // The heading of the card is the game's name on the title card, and the name of the state elsewhere.
  // Lilita One's hyphen is as long as a dash: inside a name it is drawn narrower.
  function renderHeading() {
    const o = overlay();
    const heading = o ? o.querySelector('[data-card-heading]') : null;
    const shown = o ? o.querySelector('[data-card]:not([hidden])') : null;
    if (!heading || !shown || !shown.getAttribute('data-heading')) return;
    heading.innerHTML = escapeHtml(text(shown.getAttribute('data-heading'))).replace(/-/g, '<span class="hy">-</span>');
  }

  function renderSteps() {
    document.querySelectorAll('.steps').forEach((list) => {
      const badges = list.querySelectorAll('.badge');
      badges.forEach((badge, index) => badge.setAttribute('aria-label', text('step', { n: index + 1, t: badges.length })));
    });
  }

  function renderSound() {
    const button = document.querySelector('[data-sound]');
    if (!button) return;
    const on = button.getAttribute('aria-pressed') !== 'false';
    const label = text(on ? 'snd.on' : 'snd.off');
    button.setAttribute('aria-label', label);
    button.title = label;
    const icon = button.querySelector('use');
    if (icon) icon.setAttribute('href', on ? '#i-sound-on' : '#i-sound-off');
  }

  function renderChrome() {
    renderHeading();
    renderSteps();
    renderSound();
  }

  function setPlayReachable(reachable) {
    document.querySelectorAll('[data-play]').forEach((el) => { el.inert = !reachable; });
  }

  // A card that the game raises by itself over a running game (the end of a run, a card between two levels)
  // takes no click for a moment. A tap or a key press meant for the game would otherwise land on the card's
  // gold button, and the card would be gone before anyone had read it. A pause or the settings are asked for
  // by the player, so they answer at once.
  const QUIET_MS = 500;
  let quietUntil = 0;

  // focus: false leaves focus where it is (the title card at page load is the page itself).
  function showCard(name, options) {
    const o = overlay();
    const target = part(name);
    if (!o || !target) return;
    if (o.classList.contains('hidden') && name !== 'pause' && name !== 'settings') quietUntil = performance.now() + QUIET_MS;
    o.querySelectorAll('[data-card]').forEach((el) => { el.hidden = el !== target; });
    renderHeading();
    o.classList.remove('hidden');
    setPlayReachable(false);
    const card = o.querySelector('.card');
    if (card) { card.scrollTop = 0; card.setAttribute('data-state', name); }
    markScroll();
    const primary = target.querySelector('[data-primary]');
    if (primary && !(options && options.focus === false)) primary.focus({ preventScroll: true });
  }

  // A card longer than its screen scrolls behind its gold button: the style sheet then draws a line above it.
  function markScroll() {
    const o = overlay();
    const card = o && o.querySelector('.card');
    if (!card) return;
    card.toggleAttribute('data-scrolls', card.scrollHeight > card.clientHeight + 1);
  }

  function hideCard() {
    const o = overlay();
    if (!o) return;
    if (o.contains(document.activeElement)) document.activeElement.blur();
    o.classList.add('hidden');
    setPlayReachable(true);
  }

  function initSystemPage() {
    renderChrome();
    setPlayReachable(!currentCard());
    document.addEventListener('mathArcadeLang', () => { renderChrome(); markScroll(); });
    markScroll();
    window.addEventListener('resize', markScroll);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(markScroll);
    document.addEventListener('mathArcadeSound', renderSound);
    const o = overlay();
    if (o) o.addEventListener('click', (event) => {
      if (performance.now() >= quietUntil) return;
      event.preventDefault();
      event.stopPropagation();
    }, true);
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      const name = currentCard();
      const shown = name ? part(name) : null;
      if (!shown || !shown.hasAttribute('data-escape')) return;
      const primary = shown.querySelector('[data-primary]');
      if (primary) { event.preventDefault(); primary.click(); }
    });
  }

  window.MathArcadeShell = {
    createCanvasStage,
    isGamePage,
    isSystemPage,
    overlayVisible,
    chromeVisible,
    watchChrome,
    showCard,
    hideCard,
    currentCard
  };

  function init() {
    if (isSystemPage()) initSystemPage();
    else addHubLink();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
