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
  const system = read('arcade-system.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const juice = read('arcade-juice.js');
  assert.ok(!/infinite/.test(css + system), 'no animation loops in the shared sheets');
  assert.ok(!/\.card\s*\{[^}]*(animation|transition)/.test(css + system), 'no animation on a card');
  assert.ok(/@keyframes arcade-bump\s*\{[^}]*transform:\s*scale\(1\.15\)/.test(system), 'the same pop on a page of the design system');
  assert.ok(/\.arcade-played \.overlay::before\{animation:arcade-dim 200ms/.test(system) && /@keyframes arcade-dim\{from\{opacity:0\}\}/.test(system), 'only the dim fades, 200 ms, after play');
  assert.ok(/overlay\.querySelector\('\[data-best-tag\]'\)/.test(juice), 'the tag of a system card is part of the card');
  assert.ok(!/\.stat-chip[^{]*\{[^}]*animation/.test(css) && !/\.how \.step[^{]*\{[^}]*animation/.test(css), 'no staggered entrance of chips or steps');
  assert.ok(!/arcade-hit|arcade-shine|arcade-card-in|arcade-best-glow/.test(css + juice), 'the shine, the card entrance, the glow and the shudder are gone');
  assert.ok(/@keyframes arcade-bump\s*\{[^}]*transform:\s*scale\(1\.15\)/.test(css), 'one pop for any HUD change');
  assert.ok(/bestAtStart\[key\] > 0 && now\[key\] > bestAtStart\[key\]/.test(juice), 'only a stored best above 0 can be beaten');
  assert.ok(/overlay\.insertBefore\(box, overlay\.firstChild\)/.test(juice), 'the burst is drawn under the card');
});

test('every game page loads its shared style and motion layer', () => {
  assert.ok(fs.existsSync(path.join(root, 'arcade-polish.css')));
  assert.ok(fs.existsSync(path.join(root, 'arcade-juice.js')));
  const worker = read('service-worker.js');
  assert.ok(worker.includes("'./arcade-polish.css'"), 'service worker caches arcade-polish.css');
  assert.ok(worker.includes("'./arcade-juice.js'"), 'service worker caches arcade-juice.js');

  for (const game of loadRegistry()) {
    const html = read(game.url);
    const scripts = Array.from(html.matchAll(/<script\s+src="([^"]+)"/g)).map((m) => m[1]);
    if (isSystemPage(html)) {
      // A page of the design system takes its type, its card and its motion from the system sheet alone,
      // linked before the page's own <style> (which holds only the playfield's pieces).
      assert.ok(html.includes('href="../arcade-system.css"') && html.indexOf('href="../arcade-system.css"') < html.indexOf('<style>'), `${game.id} links arcade-system.css before its own styles`);
      assert.ok(!html.includes('arcade-polish.css'), `${game.id} does not load the older polish layer`);
    } else {
      // After the page's own <style>, so the shared type floor and motion win.
      assert.ok(
        html.indexOf('href="../arcade-polish.css"') > html.lastIndexOf('</style>'),
        `${game.id} links arcade-polish.css after its inline styles`
      );
    }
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

// The shared table, then the table each migrated game adds to it (<game>/strings.js).
function loadStrings() {
  const window = {};
  vm.runInNewContext(read('strings.js'), { window });
  for (const game of loadRegistry()) {
    const own = path.join(path.dirname(game.url), 'strings.js');
    if (fs.existsSync(path.join(root, own))) vm.runInNewContext(read(own), { window, Object });
  }
  return window.MathArcadeStrings;
}

// A game page built on the design system carries data-system on <html>.
function isSystemPage(html) {
  return /<html[^>]*\sdata-system="2"/.test(html);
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
  assert.match(source, /hasAttribute\('data-k'\) \|\| el\.hasAttribute\('data-k-attr'\) \|\| el\.hasAttribute\('data-keyed'\)/);
  // On a page of the design system the dictionary adds no switcher of its own and leaves the links alone.
  assert.match(source, /const systemPage = \(\) => document\.documentElement\.hasAttribute\('data-system'\);/);
  assert.match(source, /if \(systemPage\(\) \|\| document\.querySelector\('\.lang-switcher'\)\) return;/);
  assert.match(source, /if \(!systemPage\(\)\) updateLinks\(\);/);
  // The hub is keyed throughout and no longer loads the English-keyed dictionary; the other pages still do.
  const hub = read('index.html');
  assert.match(hub, /<script src="i18n\.js"><\/script>\s*<script src="strings\.js"><\/script>/);
  assert.ok(!hub.includes('i18n-legacy.js'), 'the hub does not load the legacy dictionary');
  for (const page of ['report.html'].concat(loadRegistry().map((game) => game.url))) {
    const depth = page.includes('/') ? '\\.\\.\\/' : '';
    if (isSystemPage(read(page))) {
      // A migrated game is keyed like the hub: the shared table, then its own.
      const html = read(page);
      assert.match(html, /<script src="\.\.\/i18n\.js"><\/script>\s*<script src="\.\.\/strings\.js"><\/script>/, page + ' loads the keyed table after the core');
      if (/<html[^>]*data-lang-live/.test(html)) {
        assert.ok(!html.includes('i18n-legacy.js'), page + ' changes language in place and does not load the legacy dictionary');
      } else {
        // A game whose playfield words still come from the legacy dictionary keeps it, after the keyed tables,
        // and marks its card and its keyed HUD parts so that the dictionary's walker never rewrites them.
        assert.ok(html.indexOf('i18n-legacy.js') > html.indexOf('<script src="strings.js">'), page + ' loads the legacy dictionary after the keyed tables');
        assert.match(html, /<main class="card" id="card" data-keyed>/, page + ': the card is closed to the legacy walker');
        const open = Array.from(html.matchAll(/<(\w+)([^>]*)>/g)).filter((m) => / data-k[=-]/.test(m[2]));
        assert.ok(open.length > 0);
        for (const part of Array.from(html.matchAll(/<(div|button)[^>]*\sdata-play[^>]*>/g))) {
          if (part[0].includes('id="picker"')) continue; // filled by the game, in the game's own words
          assert.ok(part[0].includes('data-keyed'), page + ': ' + part[0] + ' is closed to the legacy walker');
        }
      }
      continue;
    }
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

// ---- Games on the design system ----

// Les enchères has no run to end and no clock to stop: its card has the menu, the card that hands the screen to
// the next player (headed by that player's name) and the rules; its end is a picture on the board, with a bar of
// buttons under it.
const OWN_CARDS = { bidchallenge: { needed: ['title', 'handoff', 'rules'], named: ['handoff'] } };

test('a migrated game has one card with four states, one gold button each, and the hub\'s picture', () => {
  const hub = read('index.html');
  const table = loadStrings();
  const text = (html) => html.replace(/&amp;/g, '&').replace(/&nbsp;/g, '\u00a0').replace(/&#8239;/g, '\u202f').replace(/\s+/g, ' ').trim();
  const migrated = loadRegistry().filter((game) => isSystemPage(read(game.url)));
  assert.ok(migrated.some((game) => game.id === 'letterwhack'), 'the reference game is on the design system');
  for (const game of migrated) {
    const html = read(game.url);
    // one card, one heading, and a chrome row that is part of the card: back link, sound, language
    assert.equal((html.match(/class="card"/g) || []).length, 1, `${game.id} has one card`);
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${game.id} has one h1`);
    const card = html.slice(html.indexOf('class="card"'));
    assert.match(card, /<div class="chrome">\s*<a class="link back" href="\.\.\/index\.html"[\s\S]*?data-sound[\s\S]*?role="radiogroup"/, `${game.id}: the back link, the sound button and the chooser are inside the card`);
    assert.ok(!/hub-link|lang-switcher|sound-toggle/.test(html), `${game.id} has no floating control`);
    // every state has exactly one gold button, and the page has a title card and an end card at least
    const parts = Array.from(card.matchAll(/<section data-card="(\w+)"([^>]*)>([\s\S]*?)<\/section>/g));
    const names = parts.map((m) => m[1]);
    const own = OWN_CARDS[game.id];
    for (const needed of own ? own.needed : ['title', 'end', 'pause']) assert.ok(names.includes(needed), `${game.id} has a ${needed} card`);
    if (own) assert.deepEqual(names, own.needed, `${game.id} has these cards only`);
    for (const [, name, attrs, inner] of parts) {
      assert.equal((inner.match(/data-primary/g) || []).length, 1, `${game.id}, ${name}: one primary button`);
      assert.equal((inner.match(/class="btn l2 primary"/g) || []).length, 1, `${game.id}, ${name}: one gold button`);
      if (own && own.named.includes(name)) assert.ok(!/data-heading/.test(attrs), `${game.id}, ${name}: the game writes its heading`);
      else assert.ok(table[(attrs.match(/data-heading="([^"]+)"/) || [])[1]], `${game.id}, ${name}: its heading is a key of the table`);
      assert.equal(name === 'title', !/\shidden/.test(attrs), `${game.id}, ${name}: only the title card shows at load`);
    }
    assert.match(parts.find((m) => m[1] === 'title')[3], /data-k="play"/, `${game.id}: the start button says "Jouer"`);
    if (own) {
      // the bar under the final picture is outside the card, with one gold button, which says "Rejouer"
      const bar = (html.slice(html.indexOf('</main>')).match(/<div class="endbar" id="endbar" hidden>([\s\S]*?)\n  <\/div>/) || [])[1] || '';
      assert.equal((bar.match(/class="btn l2 primary"/g) || []).length, 1, `${game.id}: one gold button on the end bar`);
      assert.match(bar, /class="btn l2 primary" id="restart-btn"><span class="face" data-k="again">/, `${game.id}: the replay button says "Rejouer"`);
      assert.match(bar, /<span class="tag" data-best-tag data-k="newbest" hidden>/, `${game.id}: the record tag is on the bar, hidden until earned`);
    } else {
      assert.match(parts.find((m) => m[1] === 'end')[3], /data-k="again"/, `${game.id}: the replay button says "Rejouer"`);
      // only a game whose runs are kept on the practice log links to it from its end card
      assert.equal(/href="\.\.\/report\.html"/.test(parts.find((m) => m[1] === 'end')[3]), !!game.historyKey, `${game.id}: a link to the log if, and only if, the log has its runs`);
    }
    // the emblem is the scene of the game's tile on the hub, and sits on the same ground
    const tile = hub.match(new RegExp('<a class="tile l2"[^>]*data-game="' + game.id + '"[\\s\\S]*?</a>'))[0];
    const scene = (source) => source.match(/<svg viewBox="0 0 200 120"[\s\S]*?<\/svg>/)[0].replace(/\s+/g, '');
    assert.equal(scene(card), scene(tile), `${game.id}: the emblem is the hub tile's picture`);
    const ground = (tile.match(/--fond:([#0-9a-z]+)/) || [])[1];
    assert.ok(ground, `${game.id}: the tile names its ground`);
    assert.equal((card.match(/class="emblem pic" style="--fond:([#0-9a-z]+)"/) || [])[1], ground, `${game.id}: same ground as the tile`);
    // the HTML carries the French of every key it shows
    const keyed = Array.from(html.matchAll(/<(\w+)[^>]*\sdata-k="([^"]+)"( data-k-html)?[^>]*>([\s\S]*?)<\/\1>/g));
    assert.ok(keyed.length >= 15, `${game.id} is keyed`);
    for (const [, , key, , inner] of keyed) {
      assert.ok(table[key], `${game.id}: "${key}" is in the table`);
      assert.equal(text(inner), text(table[key].fr), `${game.id}: the HTML carries the French of "${key}"`);
    }
    // nothing on the card is two-tone or drawn with an emoji
    assert.ok(!/class="acc"|⚙|🔊|🔇|◀|▶/.test(html), `${game.id}: no two-tone title, no emoji control`);
  }
});

test('language changes in place only where a page says so, and the chooser is wired in one place', () => {
  const core = read('i18n.js');
  assert.match(core, /hasAttribute\('data-lang-live'\)/);
  assert.ok(!/watchChooser|renderChooser\(/.test(read('hub-progress.js')), 'the hub leaves the chooser to i18n.js');
  assert.match(read('index.html'), /<html lang="fr" data-system="2" data-lang-live>/);
  // A page that must reload to change language does not offer the chooser while a run waits behind a card.
  assert.match(read('game-shell.js'), /card\.setAttribute\('data-state', name\)/);
  assert.match(read('arcade-system.css'), /:root:not\(\[data-lang-live\]\) \.card\[data-state="pause"\] \.lang,:root:not\(\[data-lang-live\]\) \.card\[data-state="settings"\] \.lang\{display:none\}/);
  // A game that changes language in place reads its strings when it shows them, never once at load.
  for (const game of loadRegistry()) {
    const html = read(game.url);
    if (!/<html[^>]*data-lang-live/.test(html)) continue;
    const source = read(path.join(path.dirname(game.url), 'game.js'));
    assert.ok(!/URLSearchParams\(location\.search\)\.get\('lang'\)|localStorage\.getItem\('mathArcadeLang'\)/.test(source), `${game.id} takes its language from MathArcadeI18n`);
    assert.match(source, /addEventListener\('mathArcadeLang'/, `${game.id} writes its text again when the language changes`);
  }
});

test('a renamed game has one name everywhere, and keeps its folder, id and storage keys', () => {
  const table = loadStrings();
  const games = loadRegistry();
  assert.equal(games.length, 17);
  // Tape-lettre: Letter Whack until its card was rebuilt. The first name stays only where a player never reads it.
  const game = games.find((entry) => entry.id === 'letterwhack');
  assert.deepEqual({ ...table['name.letterwhack'] }, { fr: 'Tape-lettre', en: 'Letter Tap', es: 'Toca la letra' });
  assert.equal(game.title, table['name.letterwhack'].en, 'the registry carries the English name');
  assert.deepEqual([game.url, game.bestKey, game.historyKey, game.lastPlayedKey],
    ['letterwhack-html5/index.html', 'letterwhack_best', 'dyslexiaScreening.letterwhack', 'mathArcade.lastPlayed.letterwhack'], 'folder and storage keys are unchanged');
  const old = /Letter Whack|LETTER WHACK|Golpea-letras|GOLPEA-LETRAS/;
  for (const file of ['index.html', 'strings.js', 'report.js', 'report.html', 'i18n-legacy.js', 'games-registry.js', 'manifest.webmanifest', 'letterwhack-html5/index.html', 'letterwhack-html5/strings.js']) {
    assert.ok(!old.test(read(file)), file + ' no longer shows the first name');
  }
  const page = read('letterwhack-html5/index.html');
  assert.match(page, /<title>Tape-lettre<\/title>/);
  assert.match(page, /data-heading="name\.letterwhack"/);
  // Les tours: Math Tower Defense in French and Spanish until its card was rebuilt. English keeps the name.
  const towers = games.find((entry) => entry.id === 'mathtd');
  assert.deepEqual({ ...table['name.mathtd'] }, { fr: 'Les tours', en: 'Math Tower Defense', es: 'Las torres' });
  assert.equal(towers.title, table['name.mathtd'].en, 'the registry carries the English name');
  assert.deepEqual([towers.url, towers.bestKey, towers.lastPlayedKey], ['mathtd-html5/index.html', 'mathtd_best', 'mathArcade.lastPlayed.mathtd'], 'folder and storage keys are unchanged');
  assert.match(read('mathtd-html5/index.html'), /<title>Les tours<\/title>/);
  assert.match(read('mathtd-html5/index.html'), /data-heading="name\.mathtd"/);
  assert.match(read('mathtd-html5/game.js'), /document\.title = tx\('name\.mathtd'\)/, 'the tab carries the name in the player\'s language');
  // La grenouille: Math Frogger until its card was rebuilt.
  const frog = games.find((entry) => entry.id === 'mathfrogger');
  assert.deepEqual({ ...table['name.mathfrogger'] }, { fr: 'La grenouille', en: 'Frog Hop', es: 'La rana' });
  assert.equal(frog.title, table['name.mathfrogger'].en, 'the registry carries the English name');
  assert.deepEqual([frog.url, frog.bestKey, frog.lastPlayedKey], ['mathfrogger-html5/index.html', 'mathfrogger_best', 'mathArcade.lastPlayed.mathfrogger'], 'folder and storage keys are unchanged');
  for (const file of ['index.html', 'strings.js', 'games-registry.js', 'manifest.webmanifest', 'mathfrogger-html5/index.html', 'mathfrogger-html5/strings.js']) {
    assert.ok(!/Math Frogger|MATH FROGGER|FROGGER/.test(read(file)), file + ' no longer shows the first name');
  }
  assert.match(read('mathfrogger-html5/index.html'), /<title>La grenouille<\/title>/);
  assert.match(read('mathfrogger-html5/index.html'), /data-heading="name\.mathfrogger"/);
  assert.match(read('mathfrogger-html5/game.js'), /document\.title = tx\('name\.mathfrogger'\)/);
  // Le camion: Numberfall in French and Spanish until its card was rebuilt; English keeps Numberfall.
  const truck = games.find((entry) => entry.id === 'numberfall');
  assert.deepEqual({ ...table['name.numberfall'] }, { fr: 'Le camion', en: 'Numberfall', es: 'El camión' });
  assert.equal(truck.title, table['name.numberfall'].en, 'the registry carries the English name');
  assert.deepEqual([truck.url, truck.bestKey, truck.lastPlayedKey], ['numberfall-html5/index.html', 'numberfall_best', 'mathArcade.lastPlayed.numberfall'], 'folder and storage keys are unchanged');
  assert.match(read('numberfall-html5/index.html'), /<title>Le camion<\/title>/);
  assert.match(read('numberfall-html5/index.html'), /data-heading="name\.numberfall"/);
  assert.match(read('numberfall-html5/game.js'), /document\.title = tx\('name\.numberfall'\)/);
  assert.ok(read('index.html').includes('>Le camion<'), 'the hub\'s HTML carries the French name');
  for (const [lang, name] of [['fr', 'Les tours'], ['es', 'Las torres']]) {
    assert.ok(read('index.html').includes('>Les tours<'), 'the hub\'s HTML carries the French name');
    assert.ok(!new RegExp('name\\.mathtd[^\\n]*' + lang + ": 'Math Tower Defense'").test(read('strings.js')), 'the ' + lang + ' name is ' + name);
  }
  // La caisse: Recall Crates (Rappelle-caisses, Recuerda cajas on its own title card) until its card was rebuilt.
  const crate = games.find((entry) => entry.id === 'recallcrates');
  assert.deepEqual({ ...table['name.recallcrates'] }, { fr: 'La caisse', en: 'Recall Crates', es: 'La caja' });
  assert.equal(crate.title, table['name.recallcrates'].en, 'the registry carries the English name');
  assert.deepEqual([crate.url, crate.bestKey, crate.historyKey, crate.lastPlayedKey],
    ['recallcrates-html5/index.html', 'recallcrates_best', 'dyslexiaScreening.recallcrates', 'mathArcade.lastPlayed.recallcrates'], 'folder and storage keys are unchanged');
  for (const file of ['index.html', 'strings.js', 'i18n-legacy.js', 'recallcrates-html5/index.html', 'recallcrates-html5/strings.js', 'recallcrates-html5/game.js']) {
    assert.ok(!/RAPPELLE|Rappelle-caisses|RECUERDA|Recuerda cajas/.test(read(file)), file + ' no longer shows the first French or Spanish name');
  }
  assert.match(read('recallcrates-html5/index.html'), /<title>La caisse<\/title>/);
  assert.match(read('recallcrates-html5/index.html'), /data-heading="name\.recallcrates"/);
  assert.match(read('recallcrates-html5/game.js'), /document\.title = tx\('name\.recallcrates'\)/);
  assert.ok(read('index.html').includes('>La caisse<'), 'the hub\'s HTML carries the French name');
  // L'abeille a dit: Bee Buzz Says (L'abeille dit on its own title card) until its card was rebuilt.
  const bee = games.find((entry) => entry.id === 'beebuzzsays');
  assert.deepEqual({ ...table['name.beebuzzsays'] }, { fr: 'L’abeille a dit', en: 'Bee Buzz Says', es: 'La abeja dice' });
  assert.equal(bee.title, table['name.beebuzzsays'].en, 'the registry carries the English name');
  assert.deepEqual([bee.url, bee.bestKey, bee.historyKey, bee.lastPlayedKey],
    ['beebuzzsays-html5/index.html', 'beebuzzsays_best', 'dyslexiaScreening.beebuzzsays', 'mathArcade.lastPlayed.beebuzzsays'], 'folder and storage keys are unchanged');
  assert.match(read('beebuzzsays-html5/index.html'), /<title>L’abeille a dit<\/title>/);
  assert.match(read('beebuzzsays-html5/index.html'), /data-heading="name\.beebuzzsays"/);
  assert.match(read('beebuzzsays-html5/game.js'), /document\.title = tx\('name\.beebuzzsays'\)/);
  assert.ok(read('index.html').includes('>L’abeille a dit<'), 'the hub\'s HTML carries the French name');
  // Les parachutistes: Paratroopers (Parachutistes on the French hub) until its card was rebuilt.
  const paras = games.find((entry) => entry.id === 'paratroopers');
  assert.deepEqual({ ...table['name.paratroopers'] }, { fr: 'Les parachutistes', en: 'Paratroopers', es: 'Los paracaidistas' });
  assert.equal(paras.title, table['name.paratroopers'].en, 'the registry carries the English name');
  assert.deepEqual([paras.url, paras.bestKey, paras.lastPlayedKey],
    ['paratroopers-html5/index.html', 'paratroopers_best', 'mathArcade.lastPlayed.paratroopers'], 'folder and storage keys are unchanged');
  assert.match(read('paratroopers-html5/index.html'), /<title>Les parachutistes<\/title>/);
  assert.match(read('paratroopers-html5/index.html'), /data-heading="name\.paratroopers"/);
  assert.match(read('paratroopers-html5/game.js'), /document\.title = tx\('name\.paratroopers'\)/);
  assert.ok(read('index.html').includes('>Les parachutistes<'), 'the hub\'s HTML carries the French name');
  // Les soucoupes: Math Invaders in every language until its card was rebuilt.
  const saucers = games.find((entry) => entry.id === 'mathinvaders');
  assert.deepEqual({ ...table['name.mathinvaders'] }, { fr: 'Les soucoupes', en: 'Math Invaders', es: 'Los platillos' });
  assert.equal(saucers.title, table['name.mathinvaders'].en, 'the registry carries the English name');
  assert.deepEqual([saucers.url, saucers.bestKey, saucers.lastPlayedKey],
    ['mathinvaders-html5/index.html', 'mathinvaders_best', 'mathArcade.lastPlayed.mathinvaders'], 'folder and storage keys are unchanged');
  assert.match(read('mathinvaders-html5/index.html'), /<title>Les soucoupes<\/title>/);
  assert.match(read('mathinvaders-html5/index.html'), /data-heading="name\.mathinvaders"/);
  assert.match(read('mathinvaders-html5/game.js'), /document\.title = tx\('name\.mathinvaders'\)/);
  assert.ok(read('index.html').includes('>Les soucoupes<'), 'the hub\'s HTML carries the French name');
  // L'usine: Mathris in every language until its card was rebuilt.
  const factory = games.find((entry) => entry.id === 'mathris');
  assert.deepEqual({ ...table['name.mathris'] }, { fr: 'L’usine', en: 'Box Factory', es: 'La fábrica' });
  assert.equal(factory.title, table['name.mathris'].en, 'the registry carries the English name');
  assert.deepEqual([factory.url, factory.bestKey, factory.lastPlayedKey],
    ['mathris-html5/index.html', 'mathris_best', 'mathArcade.lastPlayed.mathris'], 'folder and storage keys are unchanged');
  assert.match(read('mathris-html5/index.html'), /<title>L’usine<\/title>/);
  assert.match(read('mathris-html5/index.html'), /data-heading="name\.mathris"/);
  assert.match(read('mathris-html5/game.js'), /document\.title = tx\('name\.mathris'\)/);
  assert.ok(read('index.html').includes('>L’usine<'), 'the hub\'s HTML carries the French name');
  for (const file of ['index.html', 'mathris-html5/index.html', 'mathris-html5/strings.js', 'strings.js', 'games-registry.js'])
    assert.doesNotMatch(read(file), /Mathris|MATHRIS/, file + ' no longer says the first name');
  // La balance: Balance Scale in every language until its card was rebuilt.
  const scale = games.find((entry) => entry.id === 'balancescale');
  assert.deepEqual({ ...table['name.balancescale'] }, { fr: 'La balance', en: 'Balance Scale', es: 'La balanza' });
  assert.equal(scale.title, table['name.balancescale'].en, 'the registry carries the English name');
  assert.deepEqual([scale.url, scale.solvedKey, scale.lastPlayedKey],
    ['balancescale-html5/index.html', 'balancescale_solved', 'mathArcade.lastPlayed.balancescale'], 'folder and storage keys are unchanged');
  assert.match(read('balancescale-html5/index.html'), /<title>La balance<\/title>/);
  assert.match(read('balancescale-html5/index.html'), /data-heading="name\.balancescale"/);
  assert.match(read('balancescale-html5/game.js'), /document\.title = tx\('name\.balancescale'\)/);
  assert.ok(read('index.html').includes('>La balance<'), 'the hub\'s HTML carries the French name');
  // its hints are written from keyed sentences: none is left in English in the game's code
  assert.doesNotMatch(read('balancescale-html5/game.js'), /Start with the clue|Compare clues|Once one fruit|This puzzle's values|hints: \[\n/);
  // La pyramide: Math*bert in every language until its card was rebuilt.
  const pyramid = games.find((entry) => entry.id === 'mathbert');
  assert.deepEqual({ ...table['name.mathbert'] }, { fr: 'La pyramide', en: 'Pyramid Hop', es: 'La pirámide' });
  assert.equal(pyramid.title, table['name.mathbert'].en, 'the registry carries the English name');
  assert.deepEqual([pyramid.url, pyramid.bestKey, pyramid.lastPlayedKey],
    ['mathbert-html5/index.html', 'mathbert_best', 'mathArcade.lastPlayed.mathbert'], 'folder and storage keys are unchanged');
  assert.match(read('mathbert-html5/index.html'), /<title>La pyramide<\/title>/);
  assert.match(read('mathbert-html5/index.html'), /data-heading="name\.mathbert"/);
  assert.match(read('mathbert-html5/game.js'), /document\.title = tx\('name\.mathbert'\)/);
  assert.ok(read('index.html').includes('>La pyramide<'), 'the hub\'s HTML carries the French name');
  for (const file of ['index.html', 'mathbert-html5/index.html', 'mathbert-html5/strings.js', 'strings.js', 'games-registry.js'])
    assert.doesNotMatch(read(file), /Math\*bert|MATH\*BERT|Mathbert/, file + ' no longer says the first name');
  // Les météores: Missile Command in every language until its card was rebuilt.
  const meteors = games.find((entry) => entry.id === 'missilecommand');
  assert.deepEqual({ ...table['name.missilecommand'] }, { fr: 'Les météores', en: 'Meteor Watch', es: 'Los meteoritos' });
  assert.equal(meteors.title, table['name.missilecommand'].en, 'the registry carries the English name');
  assert.deepEqual([meteors.url, meteors.bestKey, meteors.lastPlayedKey],
    ['missilecommand-html5/index.html', 'missilecommand_best', 'mathArcade.lastPlayed.missilecommand'], 'folder and storage keys are unchanged');
  assert.match(read('missilecommand-html5/index.html'), /<title>Les météores<\/title>/);
  assert.match(read('missilecommand-html5/index.html'), /data-heading="name\.missilecommand"/);
  assert.match(read('missilecommand-html5/game.js'), /document\.title = tx\('name\.missilecommand'\)/);
  assert.ok(read('index.html').includes('>Les météores<'), 'the hub\'s HTML carries the French name');
  for (const file of ['index.html', 'missilecommand-html5/index.html', 'missilecommand-html5/strings.js', 'strings.js', 'games-registry.js'])
    assert.doesNotMatch(read(file), /Missile Command|MISSILE COMMAND/, file + ' no longer says the first name');
  // Le serpent: Math Snake in every language until its card was rebuilt; the English name stays.
  const snake = games.find((entry) => entry.id === 'mathsnake');
  assert.deepEqual({ ...table['name.mathsnake'] }, { fr: 'Le serpent', en: 'Math Snake', es: 'La serpiente' });
  assert.equal(snake.title, table['name.mathsnake'].en, 'the registry carries the English name');
  assert.deepEqual([snake.url, snake.bestKey, snake.lastPlayedKey],
    ['mathsnake-html5/index.html', 'mathsnake_best', 'mathArcade.lastPlayed.mathsnake'], 'folder and storage keys are unchanged');
  assert.match(read('mathsnake-html5/index.html'), /<title>Le serpent<\/title>/);
  assert.match(read('mathsnake-html5/index.html'), /data-heading="name\.mathsnake"/);
  assert.match(read('mathsnake-html5/game.js'), /document\.title = tx\('name\.mathsnake'\)/);
  assert.ok(read('index.html').includes('>Le serpent<'), 'the hub\'s HTML carries the French name');
  // Le vaisseau: Math Asteroids in every language until its card was rebuilt.
  const ship = games.find((entry) => entry.id === 'mathasteroids');
  assert.deepEqual({ ...table['name.mathasteroids'] }, { fr: 'Le vaisseau', en: 'Space Rocks', es: 'La nave' });
  assert.equal(ship.title, table['name.mathasteroids'].en, 'the registry carries the English name');
  assert.deepEqual([ship.url, ship.bestKey, ship.lastPlayedKey],
    ['mathasteroids-html5/index.html', 'mathasteroids_best', 'mathArcade.lastPlayed.mathasteroids'], 'folder and storage keys are unchanged');
  assert.match(read('mathasteroids-html5/index.html'), /<title>Le vaisseau<\/title>/);
  assert.match(read('mathasteroids-html5/index.html'), /data-heading="name\.mathasteroids"/);
  assert.match(read('mathasteroids-html5/game.js'), /document\.title = tx\('name\.mathasteroids'\)/);
  assert.ok(read('index.html').includes('>Le vaisseau<'), 'the hub\'s HTML carries the French name');
  for (const file of ['index.html', 'mathasteroids-html5/index.html', 'mathasteroids-html5/strings.js', 'strings.js', 'games-registry.js'])
    assert.doesNotMatch(read(file), /Math Asteroids|MATH ASTEROIDS/, file + ' no longer says the first name');
  // Les taupes: Math Whack-a-Mole in every language until its card was rebuilt.
  const moles = games.find((entry) => entry.id === 'mathwhackamole');
  assert.deepEqual({ ...table['name.mathwhackamole'] }, { fr: 'Les taupes', en: 'Mole Tap', es: 'Los topos' });
  assert.equal(moles.title, table['name.mathwhackamole'].en, 'the registry carries the English name');
  assert.deepEqual([moles.url, moles.bestKey, moles.lastPlayedKey],
    ['mathwhackamole-html5/index.html', 'mathwhack_best', 'mathArcade.lastPlayed.mathwhackamole'], 'folder and storage keys are unchanged');
  assert.match(read('mathwhackamole-html5/index.html'), /<title>Les taupes<\/title>/);
  assert.match(read('mathwhackamole-html5/index.html'), /data-heading="name\.mathwhackamole"/);
  assert.match(read('mathwhackamole-html5/game.js'), /document\.title = tx\('name\.mathwhackamole'\)/);
  assert.ok(read('index.html').includes('>Les taupes<'), 'the hub\'s HTML carries the French name');
  for (const file of ['index.html', 'mathwhackamole-html5/index.html', 'mathwhackamole-html5/strings.js', 'strings.js', 'games-registry.js'])
    assert.doesNotMatch(read(file), /Math Whack-a-Mole|WHACK-A-MOLE/, file + ' no longer says the first name');
  // Les tuiles: Math Match-3 in every language until its card was rebuilt. English keeps the name.
  const tiles = games.find((entry) => entry.id === 'mathmatch3');
  assert.deepEqual({ ...table['name.mathmatch3'] }, { fr: 'Les tuiles', en: 'Math Match-3', es: 'Las fichas' });
  assert.equal(tiles.title, table['name.mathmatch3'].en, 'the registry carries the English name');
  assert.deepEqual([tiles.url, tiles.bestKey, tiles.lastPlayedKey],
    ['mathmatch3-html5/index.html', 'mathmatch3_best', 'mathArcade.lastPlayed.mathmatch3'], 'folder and storage keys are unchanged');
  assert.match(read('mathmatch3-html5/index.html'), /<title>Les tuiles<\/title>/);
  assert.match(read('mathmatch3-html5/index.html'), /data-heading="name\.mathmatch3"/);
  assert.match(read('mathmatch3-html5/game.js'), /document\.title = tx\('name\.mathmatch3'\)/);
  assert.ok(read('index.html').includes('>Les tuiles<'), 'the hub\'s HTML carries the French name');
  // Les enchères: Bid Challenge in every language until its menu was rebuilt. English keeps the name.
  const bid = games.find((entry) => entry.id === 'bidchallenge');
  assert.deepEqual({ ...table['name.bidchallenge'] }, { fr: 'Les enchères', en: 'Bid Challenge', es: 'La subasta' });
  assert.equal(bid.title, table['name.bidchallenge'].en, 'the registry carries the English name');
  assert.deepEqual([bid.url, bid.bestKey, bid.lastPlayedKey],
    ['bidchallenge-html5/index.html', 'bidchallenge_best', 'mathArcade.lastPlayed.bidchallenge'], 'folder and storage keys are unchanged');
  assert.match(read('bidchallenge-html5/index.html'), /<title>Les enchères<\/title>/);
  assert.match(read('bidchallenge-html5/index.html'), /data-heading="name\.bidchallenge"/);
  assert.match(read('bidchallenge-html5/game.js'), /document\.title = tx\('name\.bidchallenge'\)/);
  assert.ok(read('index.html').includes('>Les enchères<'), 'the hub\'s HTML carries the French name');
  // its board has its own table of words: French says "tu" there too, and the name is written from the shared table
  assert.doesNotMatch(read('bidchallenge-html5/game.js'), /\b(vous|votre|vos)\b/i, 'no "vous" on the board');
  assert.doesNotMatch(read('bidchallenge-html5/game.js'), /BID CHALLENGE|'BID'/, 'the board does not write the first name');
  // the log page names the letter games through the older dictionary
  assert.match(read('report.js'), /title: 'Letter Tap'/);
  assert.match(read('report.js'), /title: 'Recall Crates'/);
  for (const lang of ['fr', 'es']) {
    const { t } = loadI18n({ search: '?lang=' + lang });
    assert.equal(t('Letter Tap'), table['name.letterwhack'][lang], 'the log page says the ' + lang + ' name');
    assert.equal(t('Recall Crates'), table['name.recallcrates'][lang], 'the log page says the ' + lang + ' name');
    assert.equal(t('Bee Buzz Says'), table['name.beebuzzsays'][lang], 'the log page says the ' + lang + ' name');
  }
});
