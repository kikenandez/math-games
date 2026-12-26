'use strict';
// C10. Service worker: the cache name changes with the files, every file a page loads is precached,
// an update replaces every file, and the hub and the reference game open offline.
//   node test/craft/sw.js [--base=<ref>]
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const lib = require('./lib');
function arg(name) { const a = process.argv.find((x) => x.startsWith('--' + name + '=')); return a ? a.split('=')[1] : null; }
const read = (root) => fs.readFileSync(path.join(root, 'service-worker.js'), 'utf8');
const cacheName = (s) => (s.match(/CACHE_NAME\s*=\s*'([^']+)'/) || [])[1];
const assets = (s) => Array.from(s.matchAll(/'\.\/([^']*)'/g)).map((m) => m[1] || 'index.html');

(async () => {
  const rep = lib.reporter('C10');
  const base = arg('base') || execFileSync('git', ['merge-base', 'HEAD', 'origin/main'], { cwd: lib.ROOT }).toString().trim();
  const tree = fs.mkdtempSync(path.join(os.tmpdir(), 'craft-sw-'));
  execFileSync('git', ['worktree', 'add', '--detach', tree, base], { cwd: lib.ROOT, stdio: 'ignore' });
  const srv = await lib.serve(); const browser = await lib.launch();
  try {
    const now = read(lib.ROOT); const list = assets(now);
    const changed = execFileSync('git', ['diff', '--name-only', base], { cwd: lib.ROOT }).toString().split('\n').filter(Boolean)
      .concat(execFileSync('git', ['ls-files', '--others', '--exclude-standard'], { cwd: lib.ROOT }).toString().split('\n').filter(Boolean));
    const served = changed.filter((f) => list.includes(f) && f !== 'service-worker.js');
    rep.line('cache name changed when a precached file changed', served.length === 0 || cacheName(now) !== cacheName(read(tree)), served.length + ' changed, ' + cacheName(read(tree)) + ' -> ' + cacheName(now));
    // every same-origin file the pages request is precached
    const missing = new Set(); let total = 0;
    for (const pg of lib.PAGES) {
      const { context, requests } = await lib.open(browser, srv.url + pg, { width: 390, height: 844, lang: 'fr' });
      await context.close();
      for (const u of requests) { if (!u.startsWith(srv.url)) continue; const f = u.slice(srv.url.length).split('?')[0] || 'index.html'; total += 1; if (!list.includes(f) && f !== 'service-worker.js') missing.add(f); }
    }
    rep.line('files requested by the hub, the log page and the 17 games that are precached', missing.size === 0, missing.size ? 'missing: ' + Array.from(missing).join(', ') : 'all of ' + total + ' requests');
    const absent = list.filter((f) => !fs.existsSync(path.join(lib.ROOT, f)));
    rep.line('precached files that exist', absent.length === 0, absent.length ? 'absent: ' + absent.join(', ') : list.length + ' of ' + list.length);
    // update path: visit the base, switch the server to the branch, reload twice
    const live = await lib.serve(tree);
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    await page.goto(live.url + 'index.html?lang=fr'); await page.evaluate(() => navigator.serviceWorker.ready); await page.waitForTimeout(1500);
    live.root = lib.ROOT;
    await page.reload(); await page.waitForTimeout(2500); await page.reload(); await page.waitForTimeout(1500);
    const probe = ['index.html', 'i18n.js'].concat(served.slice(0, 6));
    let fresh = 0;
    for (const f of probe) { const got = await page.evaluate((u) => fetch(u).then((r) => r.text()), live.url + f); if (got === fs.readFileSync(path.join(lib.ROOT, f), 'utf8')) fresh += 1; }
    rep.line('after an update and two reloads every probed file is the new one', fresh === probe.length, fresh + ' of ' + probe.length);
    // offline after one online visit
    const failed = []; page.on('requestfailed', (r) => { if (r.url().startsWith(live.url)) failed.push(r.url().slice(live.url.length)); });
    await ctx.setOffline(true);
    let offlineOk = true;
    for (const pg of ['index.html', 'letterwhack-html5/index.html']) { try { await page.goto(live.url + pg + '?lang=fr', { waitUntil: 'load' }); } catch (e) { offlineOk = false; } }
    rep.line('offline after one visit: hub and reference game load', offlineOk && failed.length === 0, offlineOk ? failed.length + ' failed same-origin requests' : 'a page did not load');
    await ctx.close(); await live.close();
  } finally {
    await browser.close(); await srv.close();
    execFileSync('git', ['worktree', 'remove', '--force', tree], { cwd: lib.ROOT, stdio: 'ignore' });
  }
  rep.end();
})().catch((e) => { console.error(e); process.exit(1); });
