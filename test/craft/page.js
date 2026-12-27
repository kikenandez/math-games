'use strict';
// C9 scripts off, C12 names and structure, C13 text enlarged, C14 third parties, C16 right glyphs.
//   node test/craft/page.js [page ...]      default: index.html
const fs = require('fs');
const path = require('path');
const lib = require('./lib');

(async () => {
  const pages = lib.pagesFromArgs(['index.html']);
  const srv = await lib.serve(); const browser = await lib.launch();
  const r9 = lib.reporter('C9'); const r12 = lib.reporter('C12'); const r13 = lib.reporter('C13'); const r14 = lib.reporter('C14'); const r16 = lib.reporter('C16');
  for (const pg of pages) {
    // C9, hub only
    if (pg === 'index.html') {
      const { page, context } = await lib.open(browser, srv.url + pg, { width: 390, height: 844, lang: 'fr', js: false, noLangParam: true, locale: 'en-GB' });
      const d = await page.evaluate(() => ({
        lang: document.documentElement.lang, h1: (document.querySelector('h1') || {}).textContent || '',
        links: Array.from(document.querySelectorAll('.tile[href], a[data-primary]')).map((a) => a.getAttribute('href')),
        noscript: !!document.querySelector('noscript') }));
      await context.close();
      const exist = d.links.filter((h) => h && fs.existsSync(path.join(lib.ROOT, h.split('?')[0]))).length;
      r9.line('scripts off: the page is French', d.lang === 'fr' && /Joue/.test(d.h1), d.lang + ' "' + d.h1.trim().slice(0, 30) + '"');
      r9.line('scripts off: 17 tiles and the gold button are links to files that exist', d.links.length === 18 && exist === 18, exist + ' of ' + d.links.length);
      r9.line('scripts off: a noscript sentence', d.noscript, String(d.noscript));
    }
    // C12
    {
      const { page, context } = await lib.open(browser, srv.url + pg, { width: 1440, height: 900, lang: 'fr' });
      const d = await page.evaluate(() => {
        const vis = (el) => el.getBoundingClientRect().width > 0;
        const name = (el) => (el.getAttribute('aria-label') || el.textContent || el.getAttribute('title') || (el.querySelector('img[alt]') || {}).alt || '').trim();
        const inter = Array.from(document.querySelectorAll('a[href], button, input:not([type=hidden])')).filter(vis);
        const levels = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,h6')).filter(vis).map((h) => +h.tagName[1]);
        let skipped = 0; for (let i = 1; i < levels.length; i += 1) if (levels[i] > levels[i - 1] + 1) skipped += 1;
        const scenes = Array.from(document.querySelectorAll('.tile .pic > svg'));
        return { unnamed: inter.filter((el) => !name(el)).length, total: inter.length, h1: document.querySelectorAll('h1').length, skipped,
          scenes: scenes.length, hidden: scenes.filter((s) => s.closest('[aria-hidden=true]')).length, live: !!document.querySelector('[aria-live], [role=status]') };
      });
      await context.close();
      r12.line(pg + ' interactive elements without a name', d.unnamed === 0, d.unnamed + ' of ' + d.total);
      r12.line(pg + ' one h1', d.h1 === 1, d.h1);
      r12.line(pg + ' heading levels skipped', d.skipped === 0, d.skipped);
      if (pg === 'index.html') {
        r12.line(pg + ' scenes hidden from the tree inside a named link', d.scenes === 17 && d.hidden === 17, d.hidden + ' of ' + d.scenes);
        r12.line(pg + ' save messages in a live region', d.live, String(d.live));
      }
    }
    // C13
    // The hub is measured twice at each width: as a first visit, and with the longest name of the site
    // (Los paracaidistas) in the featured frame, where the last game played is shown.
    const visits = pg === 'index.html' ? [['', 'fr', null], [', longest name featured', 'es', { 'mathArcade.lastPlayed.paratroopers': new Date().toISOString() }]] : [['', 'fr', null]];
    for (const [w, h] of [[1280, 800], [768, 1024], [390, 844]]) for (const [what, lang, storage] of visits) {
      const { page, context } = await lib.open(browser, srv.url + pg, { width: w, height: h, lang, storage });
      await page.addStyleTag({ content: 'html{font-size:200%!important}' }); await page.waitForTimeout(300);
      const d = await page.evaluate(() => { let clipped = 0; for (const el of document.querySelectorAll('body *')) { if (el.closest('svg') || !el.getBoundingClientRect().width) continue; if (Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim()) && el.scrollWidth > el.clientWidth + 1) clipped += 1; } return { clipped, side: document.documentElement.scrollWidth - window.innerWidth }; });
      await context.close();
      r13.line(pg + ' text at 200% at ' + w + what + ': clipped text, sideways scroll', d.clipped === 0 && d.side <= 0, d.clipped + ', ' + d.side + ' px');
    }
    // C14 and C16
    {
      const { page, context, requests } = await lib.open(browser, srv.url + pg, { width: 1440, height: 900, lang: 'fr' });
      const hosts = Array.from(new Set(requests.map((u) => { try { return new URL(u).host; } catch (e) { return ''; } }).filter((x) => x && x !== new URL(srv.url).host)));
      const cookies = (await context.cookies()).length;
      const okHosts = hosts.every((x) => x === 'fonts.googleapis.com' || x === 'fonts.gstatic.com');
      r14.line(pg + ' other hosts contacted', okHosts, hosts.join(', ') || 'none');
      r14.line(pg + ' cookies set', cookies === 0, cookies);
      const g = await page.evaluate(() => {
        const loaded = new Set(Array.from(document.fonts).filter((f) => f.status === 'loaded').map((f) => f.family.replace(/["']/g, '')));
        let n = 0; let ok = 0; const bad = new Set();
        const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let t;
        while ((t = w.nextNode())) {
          const el = t.parentElement; if (!t.textContent.trim() || !el || el.closest('script,style,noscript') || !el.getBoundingClientRect().width) continue;
          n += 1; const first = getComputedStyle(el).fontFamily.split(',')[0].trim().replace(/["']/g, '');
          if (loaded.has(first)) ok += 1; else bad.add(first);
        }
        return { n, ok, bad: Array.from(bad), loaded: Array.from(loaded) };
      });
      await context.close();
      r16.line(pg + ' text painted by the first family of its stack', g.n > 0 && g.ok === g.n, g.ok + ' of ' + g.n + ' text nodes' + (g.bad.length ? '; not loaded: ' + g.bad.join(', ') : '') + '; loaded: ' + g.loaded.join(', '));
    }
  }
  await browser.close(); await srv.close();
  [r9, r12, r13, r14, r16].forEach((r) => r.end());
})().catch((e) => { console.error(e); process.exit(1); });
