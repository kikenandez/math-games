'use strict';
// C15. Saves survive: a fixture with every kind of key is exported by the hub, imported into an empty
// browser, and exported again; the two exports hold the same keys and values.
//   node test/craft/saves.js
const fs = require('fs');
const os = require('os');
const path = require('path');
const lib = require('./lib');

const FIXTURE = {
  mathArcadeLang: 'fr', mathArcadeLangChosen: '1', mathArcadeMuted: '1',
  numberfall_best: '1280', mathsnake_best: '11111', balancescale_solved: JSON.stringify([1, 2, 3]),
  'mathArcade.lastPlayed.mathsnake': '2026-01-10T10:00:00.000Z', 'mathArcade.lastPlayed.numberfall': '2026-01-09T10:00:00.000Z',
  'dyslexiaScreening.letterwhack.history': JSON.stringify([{ at: '2026-01-10T10:00:00.000Z', score: 12, reversals: 2, medianRt: 900 }]),
  'dyslexiaScreening.recallcrates.history': JSON.stringify([{ at: '2026-01-10T10:00:00.000Z', score: 5, span: 4 }]),
  'dyslexiaScreening.beebuzzsays.history': JSON.stringify([{ at: '2026-01-10T10:00:00.000Z', score: 7, span: 5 }]),
};

async function exportFrom(page) {
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#export-saves')]);
  const file = path.join(os.tmpdir(), 'craft-save-' + Date.now() + '.json'); await dl.saveAs(file);
  return { file, data: JSON.parse(fs.readFileSync(file, 'utf8')).data };
}

(async () => {
  const rep = lib.reporter('C15');
  const srv = await lib.serve(); const browser = await lib.launch();
  const a = await lib.open(browser, srv.url + 'index.html', { width: 1440, height: 900, lang: 'fr', storage: FIXTURE });
  const first = await exportFrom(a.page); await a.context.close();
  const kept = Object.keys(FIXTURE).filter((k) => first.data[k] === FIXTURE[k]).length;
  rep.line('fixture keys in the export', kept === Object.keys(FIXTURE).length, kept + ' of ' + Object.keys(FIXTURE).length);
  const b = await lib.open(browser, srv.url + 'index.html', { width: 1440, height: 900, lang: 'fr' });
  await b.page.setInputFiles('#save-file', first.file);
  await b.page.waitForTimeout(1500); await b.page.waitForLoadState('load');
  const second = await exportFrom(b.page);
  const keys = Object.keys(first.data); const same = keys.filter((k) => second.data[k] === first.data[k]).length;
  rep.line('export, import, export again: keys and values equal', same === keys.length && Object.keys(second.data).length === keys.length, same + ' of ' + keys.length);
  const shown = await b.page.evaluate(() => document.body.innerText.replace(/[\u00a0\u202f]/g, ' '));
  rep.line('a stored best shows on the hub', /1 ?280|1,280|1280/.test(shown), /1 ?280|1,280|1280/.test(shown) ? 'yes' : 'no');
  await b.context.close(); await browser.close(); await srv.close(); rep.end();
})().catch((e) => { console.error(e); process.exit(1); });
