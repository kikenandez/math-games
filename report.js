// The log page: the last games of the three letter games, as this browser has kept them. Every word comes from
// the keyed table (strings.js), every number and date from the helpers of i18n.js, and the page is written again
// when the language changes. Nothing is sent anywhere: it only reads localStorage.
(function () {
  const i18n = window.MathArcadeI18n;
  // The figures count every game kept; the table lists the last eight.
  const LISTED = 8;

  // One entry per game: where its history is kept (the storage keys are unchanged), its four figures and the
  // columns of its table. A figure or a cell is [key of its label, how to read it].
  const GAMES = [
    {
      id: 'letterwhack',
      store: 'dyslexiaScreening.letterwhack',
      figures: [
        ['log.games', (rows) => count(rows.length)],
        ['log.latest', (rows) => count(rows[0].score)],
        ['log.mirror', (rows) => count(sum(rows, 'reversalErrors'))],
        ['log.typical', (rows) => time(rows[0].medianRtMs)]
      ],
      columns: [
        ['log.date', (row) => day(row.date)],
        ['hud.score', (row) => count(row.score)],
        ['log.tries', (row) => count(row.trials)],
        ['log.mirror', (row) => count(row.reversalErrors)],
        ['log.typical', (row) => time(row.medianRtMs)]
      ]
    },
    {
      id: 'recallcrates',
      store: 'dyslexiaScreening.recallcrates',
      figures: [
        ['log.games', (rows) => count(rows.length)],
        ['log.latest', (rows) => count(rows[0].score)],
        ['log.run', (rows) => count(max(rows, 'maxSpan'))],
        ['log.order', (rows) => count(sum(rows, 'orderErrors'))]
      ],
      columns: [
        ['log.date', (row) => day(row.date)],
        ['hud.score', (row) => count(row.score)],
        ['log.rounds', (row) => count(row.rounds)],
        ['log.run', (row) => count(row.maxSpan)],
        ['log.order', (row) => count(row.orderErrors)]
      ]
    },
    {
      id: 'beebuzzsays',
      store: 'dyslexiaScreening.beebuzzsays',
      figures: [
        ['log.games', (rows) => count(rows.length)],
        ['log.latest', (rows) => count(rows[0].score)],
        ['log.run', (rows) => count(max(rows, 'maxSpan'))],
        ['log.mirror', (rows) => count(sum(rows, 'mirrorConfusions'))]
      ],
      columns: [
        ['log.date', (row) => day(row.date)],
        ['hud.score', (row) => count(row.score)],
        ['log.rounds', (row) => count(row.rounds)],
        ['log.run', (row) => count(row.maxSpan)],
        ['log.mirror', (row) => count(row.mirrorConfusions)]
      ]
    }
  ];

  // Every game this browser has kept (a game keeps its last fifty), the most recent first.
  function readRows(key) {
    try {
      const store = JSON.parse(localStorage.getItem(key) || 'null');
      return Array.isArray(store && store.history) ? store.history.filter((row) => row && typeof row === 'object' && !isNaN(new Date(row.date).getTime())).reverse() : [];
    } catch (e) {
      return [];
    }
  }

  function sum(rows, key) { return rows.reduce((total, row) => total + (Number(row[key]) || 0), 0); }
  function max(rows, key) { return rows.reduce((best, row) => Math.max(best, Number(row[key]) || 0), 0); }

  // A figure the game did not record is a dash, never a zero.
  const NONE = '\u2013';
  function count(value) { return value === null || value === undefined || !Number.isFinite(Number(value)) ? NONE : i18n.num(value); }
  function day(value) { return i18n.date(value) || NONE; }
  function time(ms) {
    const n = Number(ms);
    return Number.isFinite(n) && n > 0 ? i18n.seconds(n / 1000) : NONE;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function figures(game, rows) {
    const list = el('dl', 'figs');
    game.figures.forEach(([label, read]) => {
      const item = el('div', 'fig');
      item.appendChild(el('dt', '', i18n.s(label)));
      item.appendChild(el('dd', '', read(rows)));
      list.appendChild(item);
    });
    return list;
  }

  // On a narrow screen the table is a list of games: the header row is not shown, and each cell carries its
  // own label (.lab). On a wide one the labels are hidden and the header row does the naming.
  function table(game, rows) {
    const node = el('table', 'ltable');
    // The caption names the table for a screen reader; the same sentence is the visible line above it.
    node.appendChild(el('caption', '', i18n.s('name.' + game.id) + ', ' + i18n.s('log.caption')));
    const head = el('tr');
    game.columns.forEach(([label]) => {
      const th = el('th', '', i18n.s(label));
      th.scope = 'col';
      head.appendChild(th);
    });
    const thead = el('thead');
    thead.appendChild(head);
    node.appendChild(thead);
    const body = el('tbody');
    rows.slice(0, LISTED).forEach((row) => {
      const line = el('tr');
      game.columns.forEach(([label, read]) => {
        const cell = el('td');
        cell.appendChild(el('span', 'lab', i18n.s(label)));
        cell.appendChild(el('span', 'val', read(row)));
        line.appendChild(cell);
      });
      body.appendChild(line);
    });
    node.appendChild(body);
    return node;
  }

  function render() {
    const root = document.getElementById('log-games');
    if (!root) return;
    root.textContent = '';
    GAMES.forEach((game) => {
      const rows = readRows(game.store);
      const section = el('section', 'game');
      const heading = el('h2', '', i18n.s('name.' + game.id));
      heading.id = 'log-' + game.id;
      section.setAttribute('aria-labelledby', heading.id);
      section.appendChild(heading);
      if (!rows.length) {
        section.appendChild(el('p', 'empty', i18n.s('log.empty')));
      } else {
        section.appendChild(figures(game, rows));
        const line = el('p', 'caption', i18n.s('log.caption'));
        line.setAttribute('aria-hidden', 'true');
        section.appendChild(line);
        section.appendChild(table(game, rows));
        // The note on the word "typical" stands under the one table that uses it.
        if (game.columns.some(([label]) => label === 'log.typical')) section.appendChild(el('p', 'fine typical', i18n.s('log.typical.note')));
      }
      root.appendChild(section);
    });
  }

  document.addEventListener('mathArcadeLang', render);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  else render();
})();
