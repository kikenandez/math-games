// Math Arcade hub. The page is whole without this script: French text, 17 tiles and the gold button are
// plain links. The script adds what depends on the device, the language and what has been played:
//
//   - the language chooser (one tab stop, arrow keys, no reload)
//   - names, tile labels and the sound label in the active language
//   - on a touch device, the computer-only tiles last in their shelf, in the document itself, so that
//     reading order, focus order and what the eye sees agree
//   - the featured game: the last one played, else La grenouille with touch and Le camion with a mouse
//   - a progress line under a name once there is a best score or a solved puzzle; nothing before
(function () {
  const games = window.MathArcadeGames || [];
  const i18n = window.MathArcadeI18n;
  if (!games.length || !i18n) return;

  const touch = window.matchMedia ? window.matchMedia('(hover: none), (pointer: coarse)').matches : false;
  const byId = {};
  games.forEach((game) => { byId[game.id] = game; });

  function read(key) {
    try { return key ? localStorage.getItem(key) : null; } catch (e) { return null; }
  }
  function readNumber(key) {
    const value = parseInt(read(key) || '0', 10);
    return Number.isFinite(value) ? value : 0;
  }
  function escapeHtml(text) {
    return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  // Lilita One's hyphen is as long as a dash: inside a name it is drawn narrower.
  function nameHtml(id) {
    return escapeHtml(i18n.s('name.' + id)).replace(/-/g, '<span class="hy">-</span>');
  }
  function tileOf(id) {
    return document.querySelector('.tile[data-game="' + id + '"]');
  }

  // ---- order by device -------------------------------------------------------
  function orderForDevice() {
    if (!touch) return;
    document.querySelectorAll('.tiles').forEach((grid) => {
      const marked = Array.from(grid.querySelectorAll('.tile[data-pc]'));
      marked.forEach((tile) => grid.appendChild(tile));
      const note = grid.parentElement.querySelector('.snote');
      if (note && marked.length) note.hidden = false;
    });
  }

  // ---- names, labels, progress -----------------------------------------------
  function progressText(game) {
    if (game.solvedKey) {
      const solved = readNumber(game.solvedKey);
      if (solved <= 0) return '';
      return game.solvedTotal && solved >= game.solvedTotal ? i18n.s('allsolved') : i18n.s('solved', { n: i18n.num(solved) });
    }
    const best = readNumber(game.bestKey);
    return best > 0 ? i18n.s('best', { n: i18n.num(best) }) : '';
  }

  function renderTiles() {
    games.forEach((game) => {
      const tile = tileOf(game.id);
      if (!tile) return;
      const name = tile.querySelector('.tname');
      if (name) name.innerHTML = nameHtml(game.id);
      tile.setAttribute('aria-label', i18n.s('name.' + game.id) + '. ' + i18n.s('sent.' + game.id));
      const text = progressText(game);
      let line = tile.querySelector('.tprog');
      if (!text) { if (line) line.remove(); return; }
      if (!line) {
        line = document.createElement('span');
        line.className = 'tprog';
        tile.querySelector('.ttext').appendChild(line);
      }
      line.textContent = text;
    });
  }

  // ---- the featured game -----------------------------------------------------
  function lastPlayed() {
    let best = null;
    games.forEach((game) => {
      const at = Date.parse(read(game.lastPlayedKey) || '');
      if (!isNaN(at) && tileOf(game.id) && (!best || at > best.at)) best = { id: game.id, at };
    });
    return best ? best.id : null;
  }

  // The picture is a copy of the tile's: its ids get a suffix so that no id is in the document twice.
  function pictureCopy(tile) {
    const source = tile.querySelector('.pic');
    return source.innerHTML
      .replace(/\bid="([^"]+)"/g, 'id="$1-f"')
      .replace(/url\(#([^)]+)\)/g, 'url(#$1-f)')
      .replace(/href="#([^"]+)"/g, 'href="#$1-f"');
  }

  function renderFeatured() {
    const frame = document.querySelector('.featured');
    if (!frame) return;
    const last = lastPlayed();
    const id = last || (touch ? 'mathfrogger' : 'numberfall');
    const game = byId[id];
    const tile = tileOf(id);
    if (!game || !tile) return;
    const pic = frame.querySelector('.pic');
    const button = frame.querySelector('[data-primary]');
    if (frame.getAttribute('data-game') !== id) {
      frame.setAttribute('data-game', id);
      pic.innerHTML = pictureCopy(tile);
      pic.style.setProperty('--fond', tile.querySelector('.pic').style.getPropertyValue('--fond') || 'transparent');
      pic.setAttribute('href', game.url);
      button.setAttribute('href', game.url);
    }
    const label = frame.querySelector('.flabel');
    label.setAttribute('data-k', last ? 'flabel.last' : 'flabel');
    label.textContent = i18n.s(last ? 'flabel.last' : 'flabel');
    frame.querySelector('.fname').innerHTML = nameHtml(id);
    frame.querySelector('.fsent').textContent = i18n.s('sent.' + id);
    button.setAttribute('aria-label', i18n.s('playaria', { name: i18n.s('name.' + id) }));
  }

  // A game opened from the hub becomes "the last game".
  function rememberOpened() {
    document.addEventListener('click', (event) => {
      const link = event.target.closest ? event.target.closest('a[href]') : null;
      if (!link) return;
      const holder = link.closest('[data-game]');
      const game = holder ? byId[holder.getAttribute('data-game')] : null;
      if (!game || !game.lastPlayedKey) return;
      try { localStorage.setItem(game.lastPlayedKey, new Date().toISOString()); } catch (e) { /* storage unavailable */ }
    });
  }

  // ---- language chooser ------------------------------------------------------
  function renderChooser() {
    document.querySelectorAll('[role=radiogroup] [role=radio]').forEach((radio) => {
      const on = radio.getAttribute('data-lang') === i18n.lang;
      radio.setAttribute('aria-checked', on ? 'true' : 'false');
      radio.tabIndex = on ? 0 : -1;
    });
  }

  function watchChooser() {
    const group = document.querySelector('[role=radiogroup]');
    if (!group) return;
    const radios = Array.from(group.querySelectorAll('[role=radio]'));
    const pick = (radio) => { i18n.setLang(radio.getAttribute('data-lang')); radio.focus(); };
    radios.forEach((radio, index) => {
      radio.addEventListener('click', () => pick(radio));
      radio.addEventListener('keydown', (event) => {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
        if (!step) return;
        event.preventDefault();
        pick(radios[(index + step + radios.length) % radios.length]);
      });
    });
  }

  // ---- sound, maker line, links that open a new window -----------------------
  function renderSound() {
    const button = document.querySelector('[data-sound]');
    if (!button) return;
    const on = button.getAttribute('aria-pressed') !== 'false';
    const label = button.querySelector('[data-sound-label]');
    if (label) label.textContent = i18n.s(on ? 'sound.on' : 'sound.off');
    const icon = button.querySelector('use');
    if (icon) icon.setAttribute('href', on ? '#i-sound-on' : '#i-sound-off');
  }

  function renderMaker() {
    const line = document.querySelector('[data-maker]');
    if (line) {
      const link = line.querySelector('a');
      const address = link ? link.textContent : '';
      const text = escapeHtml(i18n.s('maker'));
      if (link && text.indexOf(address) !== -1) {
        const parts = text.split(address);
        line.textContent = '';
        line.appendChild(document.createTextNode(parts[0]));
        line.appendChild(link);
        line.appendChild(document.createTextNode(parts.slice(1).join(address)));
      }
    }
    document.querySelectorAll('a[target=_blank][data-newwin]').forEach((link) => {
      link.setAttribute('aria-label', link.textContent.trim() + ' ' + i18n.s('newwin'));
    });
  }

  function render() {
    renderChooser();
    renderTiles();
    renderFeatured();
    renderSound();
    renderMaker();
    document.title = i18n.s('title');
  }

  function init() {
    orderForDevice();
    watchChooser();
    rememberOpened();
    render();
    document.addEventListener('mathArcadeLang', render);
    document.addEventListener('mathArcadeSound', renderSound);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
