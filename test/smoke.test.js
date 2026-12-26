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

test('shared motion: a card never moves, nothing loops, and losing looks like winning', () => {
  const css = read('arcade-polish.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const juice = read('arcade-juice.js');
  assert.ok(!/infinite/.test(css), 'no animation loops in the shared sheet');
  assert.ok(!/\.card\s*\{[^}]*animation/.test(css), 'no animation on a card');
  assert.ok(!/\.stat-chip[^{]*\{[^}]*animation/.test(css) && !/\.how \.step[^{]*\{[^}]*animation/.test(css), 'no staggered entrance of chips or steps');
  assert.ok(!/arcade-hit|arcade-shine|arcade-card-in|arcade-best-glow/.test(css + juice), 'the shine, the card entrance, the glow and the shudder are gone');
  assert.ok(/@keyframes arcade-bump\s*\{[^}]*transform:\s*scale\(1\.15\)/.test(css), 'one pop for any HUD change');
  assert.ok(/bestAtStart\[key\] > 0 && now\[key\] > bestAtStart\[key\]/.test(juice), 'only a stored best above 0 can be beaten');
  assert.ok(/overlay\.insertBefore\(box, overlay\.firstChild\)/.test(juice), 'the burst is drawn under the card');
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
function loadI18n({ search = '', stored = {}, languages = ['en-US'], legacy = true, strings = false } = {}) {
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
  const context = vm.createContext({ window, document, localStorage, URLSearchParams, URL });
  vm.runInContext(read('i18n.js'), context);
  if (legacy) vm.runInContext(read('i18n-legacy.js'), context);
  return { lang: window.MathArcadeI18n.lang, t: window.MathArcadeI18n.t, i18n: window.MathArcadeI18n, window, store, htmlLang: document.documentElement.lang };
}

test('language follows a link, then a pick, then the browser, then French', () => {
  // A first visit takes the browser's language.
  assert.equal(loadI18n({ languages: ['fr-FR', 'fr', 'en'] }).lang, 'fr');
  assert.equal(loadI18n({ languages: ['fr-CA'] }).lang, 'fr');
  assert.equal(loadI18n({ languages: ['es-MX', 'en'] }).lang, 'es');
  assert.equal(loadI18n({ languages: ['en-GB', 'fr'] }).lang, 'en');
  assert.equal(loadI18n({ languages: ['de-DE', 'fr-FR'] }).lang, 'fr', 'first supported entry wins');
  assert.equal(loadI18n({ languages: ['de-DE'] }).lang, 'fr', 'unsupported languages fall back to French, the source language');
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

  // The hub is written in French and keyed: every key it uses has the three languages, and the French in
  // the HTML is the table's French (so the page reads the same with scripts off).
  const hub = read('index.html');
  const table = loadStrings();
  const text = (html) => html.replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  const keyed = Array.from(hub.matchAll(/<(\w+)[^>]*\sdata-k="([^"]+)"( data-k-html)?[^>]*>([\s\S]*?)<\/\1>/g));
  assert.ok(keyed.length >= 100, 'the hub is keyed');
  for (const [, , key, , inner] of keyed) {
    assert.ok(table[key] && table[key].fr && table[key].en && table[key].es, `"${key}" has French, English and Spanish`);
    const french = table[key].fr.replace(/\{@([\w.]+)\}/g, (all, other) => table[other].fr);
    assert.equal(text(inner), text(french), `the hub's HTML carries the French of "${key}"`);
  }
  for (const key of ['h1', 'sub', 'hint', 'play', 's1', 's2', 's3', 'a.h', 'name.paratroopers', 'sent.paratroopers']) {
    assert.ok(keyed.some((m) => m[2] === key) || /^(name|sent)\./.test(key), `the hub shows "${key}"`);
    assert.notEqual(table[key].en, table[key].fr, `"${key}" is translated to English`);
  }
});

// ---- Keyed strings (strings.js) ----

function loadStrings() {
  const window = {};
  vm.runInNewContext(read('strings.js'), { window });
  return window.MathArcadeStrings;
}

// Strings addressed to adults, where neither "tu" nor "vous" is used. Everything else speaks to a player.
const ADULT_KEYS = /^(title|desc|adults|a\.h|a\d\.|tbl\.|screen\.|pract\.|saves\.|loglink|lic|maker|support|newwin|noscript|log\.)/;

test('every keyed string exists in French, English and Spanish', () => {
  const table = loadStrings();
  const keys = Object.keys(table);
  assert.ok(keys.length >= 90, 'the table holds the hub and chrome strings');
  for (const key of keys) {
    for (const lang of ['fr', 'en', 'es']) {
      assert.equal(typeof table[key][lang], 'string', key + ' has ' + lang);
      assert.ok(table[key][lang].trim().length > 0, key + ' is not empty in ' + lang);
    }
    assert.deepEqual(Object.keys(table[key]).sort(), ['en', 'es', 'fr'], key + ' has the three languages only');
  }
});

test('keyed strings follow each language\'s typography and the voice rules', () => {
  const table = loadStrings();
  const problems = [];
  const bad = (key, lang, why) => problems.push(key + ' [' + lang + '] ' + why);
  for (const key of Object.keys(table)) {
    // Markup is not prose: an address inside <code> and the attributes of a tag are left out of the lints.
    const prose = (text) => text.replace(/<code>.*?<\/code>/g, 'x').replace(/<[^>]+>/g, '');
    const fr = prose(table[key].fr); const en = prose(table[key].en); const es = prose(table[key].es);
    // French: a no-break space before a colon, a narrow one before ; ! ?, and inside « ».
    if (/[^\u00a0]:(?!\/\/)/.test(fr.replace(/\{[a-z]+\}/g, 'x'))) bad(key, 'fr', 'colon without U+00A0');
    if (/[^\u202f][;!?]/.test(fr)) bad(key, 'fr', '; ! ? without U+202F');
    if (/«[^\u00a0]|[^\u00a0]»/.test(fr)) bad(key, 'fr', '« » without U+00A0');
    if (/['"]/.test(fr)) bad(key, 'fr', 'straight apostrophe or quote');
    // Spanish: opening marks.
    if ((es.match(/¡/g) || []).length !== (es.match(/!/g) || []).length) bad(key, 'es', '¡ and ! do not match');
    if ((es.match(/¿/g) || []).length !== (es.match(/\?/g) || []).length) bad(key, 'es', '¿ and ? do not match');
    if (/['"]/.test(en)) bad(key, 'en', 'straight quote');
    for (const [lang, text] of [['fr', fr], ['en', en], ['es', es]]) {
      if (/[▶◀→←♥✓⚙★·—]|\p{Extended_Pictographic}/u.test(text)) bad(key, lang, 'arrow, symbol, middle dot, em dash or emoji');
      if (/\d\u202f\d/.test(text)) bad(key, lang, 'narrow space inside a number');
    }
    if (ADULT_KEYS.test(key)) {
      if (/\b(tu|te|ton|ta|tes|toi|vous|votre|vos)\b/i.test(fr)) bad(key, 'fr', 'an address form in an adults\' string');
    } else {
      if (/\b(vous|votre|vos)\b/i.test(fr) || /\b(?!chez\b|assez\b|nez\b)\p{L}+ez\b/iu.test(fr)) bad(key, 'fr', 'vous form');
      if (/\b(erreurs?|raté\p{L}*|faux|manqu\p{L}*|mal|trop de)\b/iu.test(fr)) bad(key, 'fr', 'marks the player');
      if (/\b(miss|missed|misses|wrong|wrongly|too many)\b/i.test(en)) bad(key, 'en', 'marks the player');
      if (/\b(fallos?|mal|demasiad\p{L}*)\b/iu.test(es)) bad(key, 'es', 'marks the player');
    }
  }
  assert.deepEqual(problems, []);
});

test('numbers, seconds and dates follow each language', () => {
  const at = (lang) => loadI18n({ search: '?lang=' + lang, legacy: false }).i18n;
  const today = '2026-02-16T12:00:00';
  const cases = {
    fr: ['1\u00a0280', '11\u00a0111', '0,9\u00a0s', 'le\u00a014\u00a0févr.', 'hier', 'aujourd\u2019hui'],
    en: ['1,280', '11,111', '0.9\u00a0s', '14\u00a0Feb', 'yesterday', 'today'],
    es: ['1280', '11\u00a0111', '0,9\u00a0s', 'el\u00a014\u00a0feb', 'ayer', 'hoy']
  };
  for (const lang of ['fr', 'en', 'es']) {
    const i = at(lang);
    const got = [i.num(1280), i.num(11111), i.seconds(0.9), i.date('2026-02-14T09:00:00', today), i.date('2026-02-15T23:00:00', today), i.date('2026-02-16T01:00:00', today)];
    assert.deepEqual(got, cases[lang], lang);
  }
});

test('a keyed lookup returns the active language and fills placeholders', () => {
  for (const lang of ['fr', 'en', 'es']) {
    const { i18n, window } = loadI18n({ search: '?lang=' + lang, legacy: false });
    window.MathArcadeStrings = loadStrings();
    assert.equal(i18n.s('play'), { fr: 'Jouer', en: 'Play', es: 'Jugar' }[lang]);
    assert.equal(i18n.s('best', { n: i18n.num(1280) }), { fr: 'Record\u00a0: 1\u00a0280', en: 'Best: 1,280', es: 'Récord: 1280' }[lang]);
    assert.equal(i18n.s('no.such.key'), 'no.such.key');
  }
});

test('no legacy translation equals a different English key', () => {
  // The legacy walker applies a reverse map even in English, so such a translation would rewrite English text.
  const source = read('i18n-legacy.js');
  const map = vm.runInNewContext('(' + source.match(/const map = (\{[\s\S]*?\n  \});\n/)[1] + ')');
  const english = new Set();
  for (const lang of Object.keys(map)) for (const key of Object.keys(map[lang])) english.add(key);
  const clashes = [];
  for (const lang of Object.keys(map)) for (const key of Object.keys(map[lang])) {
    const value = map[lang][key];
    if (value !== key && english.has(value)) clashes.push(lang + ': ' + key + ' -> ' + value);
  }
  assert.deepEqual(clashes, []);
});

test('the legacy walker leaves keyed elements alone', () => {
  const source = read('i18n-legacy.js');
  assert.match(source, /hasAttribute\('data-k'\) \|\| el\.hasAttribute\('data-k-attr'\)/);
  // The hub is keyed throughout and no longer loads the English-keyed dictionary; the other pages still do.
  const hub = read('index.html');
  assert.match(hub, /<script src="i18n\.js"><\/script>\s*<script src="strings\.js"><\/script>/);
  assert.ok(!hub.includes('i18n-legacy.js'), 'the hub does not load the legacy dictionary');
  for (const page of ['report.html'].concat(loadRegistry().map((game) => game.url))) {
    const depth = page.includes('/') ? '\\.\\.\\/' : '';
    assert.match(read(page), new RegExp('<script src="' + depth + 'i18n\\.js"><\\/script>\\s*<script src="' + depth + 'i18n-legacy\\.js"><\\/script>'), page + ' loads the legacy dictionary after the core');
  }
});

// ---- The hub ----

test('hub shelves, the table of the games and the marks agree with the registry', () => {
  const hub = read('index.html');
  const games = loadRegistry();
  const shelf = (id) => Array.from(hub.split('<section class="shelf')
    .find((part) => part.includes('id="' + id + '"')).matchAll(/<a class="tile l2" href="([^"]+)" data-game="([^"]+)"( data-pc)?/g));
  const counts = ['calcul', 'lettres', 'autres'].map((id) => shelf(id).length);
  assert.deepEqual(counts, [11, 4, 2]);
  const tiles = ['calcul', 'lettres', 'autres'].flatMap(shelf);
  for (const game of games) {
    const tile = tiles.find((m) => m[2] === game.id);
    assert.ok(tile, game.id + ' has a tile');
    assert.equal(tile[1], game.url, game.id + ' links to its page with a plain href');
    assert.equal(Boolean(tile[3]), game.compatibility === 'pc', game.id + ': the computer mark follows the registry');
  }
  const rows = Array.from(hub.matchAll(/<tr><td data-k="name\.([a-z0-9]+)"[^>]*>[^<]*<\/td><td data-k="pract\.\1"[^>]*>[^<]*<\/td><td data-k="screen\.(pc|any)"/g));
  assert.equal(rows.length, 17, 'the table has 17 rows');
  assert.equal(rows.filter((m) => m[2] === 'pc').length, games.filter((game) => game.compatibility === 'pc').length, 'six computer-only rows');
  for (const [, id, screen] of rows) assert.equal(screen === 'pc', games.find((game) => game.id === id).compatibility === 'pc', id);
  // Sentences that wait for the owner or for self-hosted fonts are not shipped.
  assert.ok(!/dyslexi|dislexi|Rien n’est envoyé|Nothing is sent anywhere|No se envía nada/.test(hub + read('strings.js')), 'gated sentences are absent');
});

test('the mark and the letters figure are one shape drawn once and used four times', () => {
  const hub = read('index.html');
  const mark = hub.match(/<symbol id="mark"[\s\S]*?<\/symbol>/)[0];
  assert.equal((mark.match(/<g id="mark-b">/g) || []).length, 1);
  assert.equal((mark.match(/<use href="#mark-b"/g) || []).length, 3);
  assert.ok(!/<text/.test(mark), 'no text glyph inside the mark');
  assert.equal((hub.match(/<g id="forme"/g) || []).length, 1);
  assert.equal((hub.match(/<use href="#forme"/g) || []).length, 8, 'the figure appears twice, four uses each');
  assert.equal((hub.match(/data-primary/g) || []).length, 1, 'one gold button');
  assert.match(hub, /<noscript><p[^>]*>Les jeux ont besoin de JavaScript pour fonctionner\.<\/p><\/noscript>/);
});

test('link preview, icons and manifest are in place', () => {
  const hub = read('index.html');
  const table = loadStrings();
  const attr = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  // A crawler runs no script: the tags carry the French of the table, in the HTML itself.
  assert.ok(hub.includes('<meta name="description" content="' + attr(table.desc.fr) + '">'));
  assert.ok(hub.includes('<meta property="og:title" content="' + attr(table.title.fr) + '">'));
  assert.ok(hub.includes('<meta property="og:description" content="' + attr(table.desc.fr) + '">'));
  assert.ok(hub.includes('<meta property="og:image:alt" content="' + attr(table['og.alt'].fr) + '">'));
  assert.match(hub, /<meta property="og:image" content="https:\/\/play\.studio84\.fr\/icons\/og\.png">/);
  // PNG header: width and height are the two big-endian integers after "IHDR".
  const size = (file) => { const b = fs.readFileSync(path.join(root, file)); return b.readUInt32BE(16) + 'x' + b.readUInt32BE(20); };
  assert.equal(size('icons/og.png'), '1200x630');
  assert.ok(fs.statSync(path.join(root, 'icons/og.png')).size < 300000, 'the preview image is under 300 kB');
  assert.equal(size('icons/favicon-32.png'), '32x32');
  assert.equal(size('icons/apple-touch-icon.png'), '180x180');
  assert.ok(!/<text/.test(read('icons/favicon.svg')), 'no text glyph in the tab icon');
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.background_color, '#fff4dc');
  assert.equal(manifest.description, table['app.desc'].fr);
  assert.equal(manifest.icons.length, 3);
  for (const icon of manifest.icons) assert.equal(size(icon.src), icon.sizes, icon.src + ' has its stated size');
  assert.ok(manifest.icons.some((icon) => icon.purpose === 'maskable'));
});
