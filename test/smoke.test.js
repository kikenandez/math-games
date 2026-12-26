const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

function loadRegistry() {
  const context = { window: {} };
  vm.runInNewContext(read('games-registry.js'), context);
  return context.window.MathArcadeGames;
}

test('game registry maps to hub cards and game pages', () => {
  const html = read('index.html');
  const games = loadRegistry();
  assert.equal(games.length, 17);

  for (const game of games) {
    assert.match(game.id, /^[a-z0-9]+$/);
    assert.ok(game.title);
    assert.ok(html.includes(`href="${game.url}"`), `${game.id} has a hub card`);
    assert.ok(fs.existsSync(path.join(root, game.url)), `${game.id} page exists`);
  }
});

test('local script tags point to existing static files', () => {
  const htmlFiles = ['index.html', 'report.html']
    .concat(loadRegistry().map((game) => game.url));

  for (const rel of htmlFiles) {
    const html = read(rel);
    const dir = path.dirname(path.join(root, rel));
    const scripts = Array.from(html.matchAll(/<script\s+src="([^"]+)"/g)).map((m) => m[1]);
    for (const src of scripts) {
      if (/^(https?:)?\/\//.test(src)) continue;
      assert.ok(fs.existsSync(path.resolve(dir, src)), `${rel} script exists: ${src}`);
    }
  }
});

test('every game page loads the shared chrome scripts in order', () => {
  for (const game of loadRegistry()) {
    const html = read(game.url);
    const scripts = Array.from(html.matchAll(/<script\s+src="([^"]+)"/g)).map((m) => m[1]);
    for (const shared of ['../i18n.js', '../game-shell.js', '../audio.js']) {
      assert.ok(scripts.includes(shared), `${game.id} loads ${shared}`);
    }
    assert.ok(
      scripts.indexOf('../game-shell.js') < scripts.indexOf('../audio.js'),
      `${game.id} loads game-shell.js before audio.js`
    );
    assert.ok(html.includes('<canvas id="game"'), `${game.id} has the game canvas the shell keys on`);
  }
});

test('every game page loads the shared polish layer', () => {
  assert.ok(fs.existsSync(path.join(root, 'arcade-polish.css')));
  assert.ok(fs.existsSync(path.join(root, 'arcade-juice.js')));
  const worker = read('service-worker.js');
  assert.ok(worker.includes("'./arcade-polish.css'"), 'service worker caches arcade-polish.css');
  assert.ok(worker.includes("'./arcade-juice.js'"), 'service worker caches arcade-juice.js');

  for (const game of loadRegistry()) {
    const html = read(game.url);
    const scripts = Array.from(html.matchAll(/<script\s+src="([^"]+)"/g)).map((m) => m[1]);
    // After the page's own <style>, so the shared type floor and motion win.
    assert.ok(
      html.indexOf('href="../arcade-polish.css"') > html.lastIndexOf('</style>'),
      `${game.id} links arcade-polish.css after its inline styles`
    );
    assert.ok(scripts.includes('../arcade-juice.js'), `${game.id} loads ../arcade-juice.js`);
    assert.ok(
      scripts.indexOf('../game-shell.js') < scripts.indexOf('../arcade-juice.js') &&
      scripts.indexOf('../arcade-juice.js') < scripts.indexOf('game.js'),
      `${game.id} loads arcade-juice.js after the shell and before the game`
    );
  }
});

test('project JavaScript files pass syntax check', () => {
  const jsFiles = fs.readdirSync(root, { recursive: true })
    .filter((file) => file.endsWith('.js'))
    .filter((file) => !file.includes(`${path.sep}.git${path.sep}`));

  for (const file of jsFiles) {
    execFileSync(process.execPath, ['--check', path.join(root, file)], { stdio: 'pipe' });
  }
});

// Runs i18n.js with just enough of a browser around it to read which language it picks.
function loadI18n({ search = '', stored = {}, languages = ['en-US'] } = {}) {
  const store = { ...stored };
  const localStorage = {
    getItem: (key) => (key in store ? store[key] : null),
    setItem: (key, value) => { store[key] = String(value); }
  };
  const window = {
    location: { search, href: 'https://example.test/index.html' + search },
    navigator: { languages, language: languages[0] },
    localStorage
  };
  const document = { documentElement: {}, addEventListener() {} };
  vm.runInNewContext(read('i18n.js'), { window, document, localStorage, URLSearchParams, URL });
  return { lang: window.MathArcadeI18n.lang, t: window.MathArcadeI18n.t, store, htmlLang: document.documentElement.lang };
}

test('language follows a link, then a pick, then the browser, then English', () => {
  // A first visit takes the browser's language.
  assert.equal(loadI18n({ languages: ['fr-FR', 'fr', 'en'] }).lang, 'fr');
  assert.equal(loadI18n({ languages: ['fr-CA'] }).lang, 'fr');
  assert.equal(loadI18n({ languages: ['es-MX', 'en'] }).lang, 'es');
  assert.equal(loadI18n({ languages: ['en-GB', 'fr'] }).lang, 'en');
  assert.equal(loadI18n({ languages: ['de-DE', 'fr-FR'] }).lang, 'fr', 'first supported entry wins');
  assert.equal(loadI18n({ languages: ['de-DE'] }).lang, 'en', 'unsupported languages fall back to English');
  assert.equal(loadI18n({ languages: ['fr-FR'] }).htmlLang, 'fr');

  // A ?lang= link wins over the browser and is remembered as a pick.
  const linked = loadI18n({ search: '?lang=en', languages: ['fr-FR'] });
  assert.equal(linked.lang, 'en');
  assert.equal(loadI18n({ stored: linked.store, languages: ['fr-FR'] }).lang, 'en');

  // A language picked earlier wins over the browser.
  assert.equal(loadI18n({ stored: { mathArcadeLang: 'es' }, languages: ['fr-FR'] }).lang, 'es');
  assert.equal(
    loadI18n({ stored: { mathArcadeLang: 'en', mathArcadeLangChosen: '1' }, languages: ['fr-FR'] }).lang,
    'en'
  );

  // English used to be stored on every first visit, so on its own it is not a pick.
  assert.equal(loadI18n({ stored: { mathArcadeLang: 'en' }, languages: ['fr-FR'] }).lang, 'fr');
  assert.equal(loadI18n({ stored: { mathArcadeLang: 'en' }, languages: ['en-US'] }).lang, 'en');
});

test('game-over titles and hub labels have French and Spanish text', () => {
  const samples = [
    '<span class="acc">GAME</span> OVER',
    '<span class="math">GAME</span> <span class="inv">OVER</span>',
    '<span class="num">GAME</span> <span class="fall">OVER</span>',
    '<span class="acc">SHIP</span> LOST',
    '<span class="acc">CITIES</span> <span class="acc2">LOST</span>',
    'the formation breached the defense line',
    'SLITHER AGAIN',
    '3/10 EATEN',
    'Clue 2',
    'Not played',
    '3 days ago'
  ];
  for (const lang of ['fr', 'es']) {
    const { t } = loadI18n({ search: '?lang=' + lang });
    for (const text of samples) {
      assert.notEqual(t(text), text, `${lang} has a translation for "${text}"`);
    }
  }

  // The hub's intro and the Paratroopers card are keyed on their exact English text.
  const hub = read('index.html');
  const lead = hub.match(/<p class="lead">([^<]+)<\/p>/)[1];
  const paratroopers = hub.match(/<p class="desc">(Defend your turret[\s\S]*?)<\/p>/)[1];
  for (const lang of ['fr', 'es']) {
    const { t } = loadI18n({ search: '?lang=' + lang });
    assert.notEqual(t(lead), lead, `${lang} translates the hub intro`);
    assert.notEqual(t(paratroopers), paratroopers, `${lang} translates the Paratroopers card`);
  }
});
