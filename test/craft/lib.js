'use strict';
// Shared helpers for the craft checks. Run every script with:
//   NODE_PATH=$(npm root -g) node test/craft/<script>.js
// Nothing here is loaded by a page.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..', '..');
const SIZES = [[360, 800], [390, 844], [600, 960], [768, 1024], [1024, 768], [1280, 800], [1440, 900]];
const LANGS = ['fr', 'en', 'es'];
const GAMES = ['numberfall', 'mathinvaders', 'mathris', 'balancescale', 'mathfrogger', 'mathbert',
  'missilecommand', 'mathasteroids', 'mathsnake', 'mathwhackamole', 'mathmatch3', 'mathtd',
  'paratroopers', 'letterwhack', 'recallcrates', 'beebuzzsays', 'bidchallenge'];
const PAGES = ['index.html', 'report.html'].concat(GAMES.map((g) => g + '-html5/index.html'));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json',
  '.webmanifest': 'application/manifest+json', '.md': 'text/markdown; charset=utf-8' };
const FONT_HOSTS = /fonts\.(googleapis|gstatic)\.com/;

// A static server on a free port. `root` can be swapped while it runs (used by the service worker check).
function serve(root) {
  const state = { root: root || ROOT, log: [] };
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]);
    if (p.endsWith('/')) p += 'index.html';
    const file = path.join(state.root, p);
    if (!file.startsWith(state.root)) { res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, buf) => {
      state.log.push({ path: p, ok: !err });
      if (err) { res.writeHead(404); res.end('not found'); return; }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      res.end(buf);
    });
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => {
    state.url = 'http://127.0.0.1:' + server.address().port + '/';
    state.close = () => new Promise((r) => server.close(r));
    resolve(state);
  }));
}

// Web font responses are fetched once per run and replayed, so that renders do not depend on the network.
const fontCache = new Map();
async function cachedFont(route) {
  const url = route.request().url();
  try {
    if (!fontCache.has(url)) {
      const res = await route.fetch();
      fontCache.set(url, { status: res.status(), headers: res.headers(), body: await res.body() });
    }
    await route.fulfill(fontCache.get(url));
  } catch (e) { await route.abort().catch(() => {}); }
}

function launch() { return chromium.launch(); }

// One page in its own context. opts: width, height, lang, fonts (false aborts every font request so the
// fallback stacks paint), touch, reducedMotion, js, scale, serviceWorkers, contrast.
async function open(browser, url, opts) {
  const o = Object.assign({ width: 390, height: 844, lang: 'fr', fonts: true, js: true, scale: 1 }, opts || {});
  const touch = o.touch === undefined ? o.width < 1024 : o.touch;
  const context = await browser.newContext({
    viewport: { width: o.width, height: o.height }, deviceScaleFactor: o.scale, hasTouch: touch, isMobile: false,
    locale: o.locale || { fr: 'fr-FR', en: 'en-GB', es: 'es-ES' }[o.lang] || o.lang,
    javaScriptEnabled: o.js, reducedMotion: o.reducedMotion ? 'reduce' : 'no-preference',
    forcedColors: 'none', serviceWorkers: o.serviceWorkers || 'block',
    contrast: o.contrast || 'no-preference',
  });
  if (!o.fonts) await context.route(FONT_HOSTS, (r) => r.abort());
  else await context.route(FONT_HOSTS, cachedFont);
  if (o.storage) await context.addInitScript((s) => { try { for (const k in s) localStorage.setItem(k, s[k]); } catch (e) {} }, o.storage);
  const page = await context.newPage();
  const requests = [];
  page.on('request', (r) => requests.push(r.url()));
  if (o.before) await o.before(page, context);
  const full = url + (o.noLangParam ? '' : (url.includes('?') ? '&' : '?') + 'lang=' + o.lang);
  await page.goto(full, { waitUntil: 'load' });
  // A font file is only requested once some text needs it, which can be after "load": ask for every declared
  // face now, so that a render never catches the fallback face by accident.
  if (o.js) await page.evaluate(() => Promise.all(Array.from(document.fonts || []).map((f) => f.load().catch(() => null))).then(() => document.fonts.ready)).catch(() => {});
  await page.waitForTimeout(o.settle === undefined ? 300 : o.settle);
  return { page, context, requests };
}

// Reporter: one line per check, "C1 PASS name: value". The process exits 1 if any line failed.
function reporter(id) {
  let failed = 0; let total = 0;
  return {
    line(name, pass, value) {
      total += 1; if (!pass) failed += 1;
      console.log(id + ' ' + (pass ? 'PASS' : 'FAIL') + ' ' + name + (value === undefined ? '' : ': ' + value));
    },
    note(text) { console.log(id + ' NOTE ' + text); },
    end() {
      console.log(id + ' ' + (failed ? 'FAILED' : 'PASSED') + ' ' + (total - failed) + ' of ' + total + ' lines');
      process.exitCode = failed ? 1 : 0;
    },
  };
}

// WCAG 2 contrast ratio of two [r, g, b] colours.
function luminance(rgb) {
  const c = rgb.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function contrast(a, b) { const x = luminance(a); const y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }

// Which pages to check: every script takes page paths as arguments; with none it uses its own default list.
function pagesFromArgs(defaults) { const a = process.argv.slice(2).filter((x) => !x.startsWith('--')); return a.length ? a : defaults; }
function flag(name) { return process.argv.includes('--' + name); }

module.exports = { ROOT, SIZES, LANGS, GAMES, PAGES, FONT_HOSTS, serve, launch, open, reporter, contrast, luminance, pagesFromArgs, flag };
