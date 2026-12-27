# Math Arcade

A handcrafted collection of browser-native math arcade games.

**by [kikenandez](https://www.patreon.com/c/kikenandez)**

If you enjoy these games, please consider [supporting on Patreon ❤](https://www.patreon.com/c/kikenandez).

---

17 free games with numbers, and with the letters b, d, p and q, for ages 6 to 99 and over. No account and no ads. In French, English and Spanish.

## Games

A game is called by the thing in its picture, and has one name in each language, used everywhere.

| French | English | Spanish | What you do | Screen |
|---|---|---|---|---|
| Le camion | Numberfall | El camión | A truck tosses crates, each marked with a sum. Type the answer before they land. | computer |
| Les soucoupes | Math Invaders | Los platillos | Saucers come down, each with a sum. Type an answer and every saucer with that answer is gone. | computer |
| L’usine | Box Factory | La fábrica | Boxes drop into the factory. Click the ones the rule asks for. | computer |
| La balance | Balance Scale | La balanza | Each scale is a clue. Work out what each fruit weighs. | computer |
| La grenouille | Frog Hop | La rana | Cross the road and the river. On the way, eat the numbers the rule asks for. | any |
| La pyramide | Pyramid Hop | La pirámide | Hop from cube to cube. Going down adds 1, going up takes 1 away: bring the orange cubes to 0. | any |
| Les météores | Meteor Watch | Los meteoritos | Meteors are falling on six cities. Aim and fire to stop them. | any |
| Le vaisseau | Space Rocks | La nave | Fly the ship. Shoot only the rocks that make the target number. | any |
| Le serpent | Math Snake | La serpiente | Steer the snake to the right apples: evens, primes, multiples. | any |
| Les taupes | Mole Tap | Los topos | Moles pop up holding numbers. Tap only the ones the rule asks for. | any |
| Les tuiles | Math Match-3 | Las fichas | Swap two tiles that touch. Line up three numbers that fit the rule. | any |
| Les tours | Math Tower Defense | Las torres | Numbers walk along the path. Place towers that subtract or divide to bring them down to 0. | any |
| Les parachutistes | Paratroopers | Los paracaidistas | Letters float down on parachutes. Aim at the ones you are asked for, p or q, b or d, and let the others land. | computer |
| Tape-lettre | Letter Tap | Toca la letra | Letters pop out of the holes. Tap only the one you are asked for: b, d, p or q. | any |
| La caisse | Recall Crates | La caja | The crate opens on a few letters, then shuts. Type them back in the same order. | any |
| L’abeille a dit | Bee Buzz Says | La abeja dice | The bee lands on letters, one at a time. Tap the same letters in the same order. | any |
| Les enchères | Bid Challenge | La subasta | Everyone gets 20 stars and bids in secret on 10 places. For 2 to 4 players on one screen. | computer |

6 games need a keyboard or a mouse ("computer"); on a touch screen their tiles are last in their shelf and say so. Folder names (`numberfall-html5`, `mathtd-html5`…) and the keys of saved scores are the games' first names and did not change with the names above.

## Running locally

Open `index.html` in a browser. Everything runs client-side — no server needed. To try the offline cache as well, serve the folder (`python3 -m http.server`) and open `http://localhost:8000`.

## Pages

- **The hub** (`index.html`): one featured game with the one gold button, three shelves of tiles (Calcul, Lettres, Autres jeux), a section for teachers, carers and families, and the export and import of saved scores.
- **A game** (`<game>-html5/index.html`): the playfield, and over it one card that shows the title, the end of a run, the pause or the settings. The top row of the card has the way back to the games, the sound button and the language chooser; it shows only while a card is up, never over a running game. **M** turns the sound on and off at any time; in La caisse and L'abeille a dit, where M can be an answer, only while a card is up.
- **The log** (`report.html`, "Suivi des jeux de lettres"): the last games of the three letter games, for the adult beside the player. It describes games played and is not a diagnosis.

## Languages

French is the source language and says *tu* to players. The site opens in the browser's language when that is French, English or Spanish, and in French otherwise. The chooser (FR, EN, ES), or a link ending in `?lang=fr`, `?lang=en` or `?lang=es`, overrides that and is remembered.

Every word is a keyed string in `strings.js` or in a game's own `strings.js`, in the three languages; the HTML carries the French. `node --test test/smoke.test.js` refuses a string that is missing a language, French typography that is off (the spaces before `: ; ! ?`), *vous*, and words that mark the player (erreur, raté, wrong, missed…).

## Saved data

Scores, the last game played, the language and the sound setting stay in the browser's `localStorage`. Nothing about a player is sent anywhere by the site's own code. The pages do ask Google Fonts for their two typefaces. The hub can export the saved data to a file and import it in another browser.

## Design

The look, the type sizes, the layout numbers and the motion rules are in [DESIGN.md](DESIGN.md); `arcade-system.css` is their one style sheet, linked by every page. `node test/craft/docs.js` compares the numbers of the document with what the pages render.

## Structure

| Path | What it is |
|---|---|
| `index.html`, `hub-progress.js`, `save-data.js` | The hub, the scores on its tiles, export and import |
| `<game>-html5/` | One game: `index.html`, `game.js`, `strings.js` |
| `report.html`, `report.js` | The log of the letter games |
| `arcade-system.css`, `icons.svg`, `icons/` | The design system's sheet, icons and images |
| `i18n.js`, `strings.js`, `i18n-legacy.js` | Language choice and formats; the shared strings; the French and Spanish of words drawn on thirteen playfields |
| `game-shell.js`, `arcade-juice.js`, `audio.js`, `storage.js` | Shared by the games: the card, feedback motion, sound, saved scores |
| `games-registry.js` | The list of the 17 games |
| `service-worker.js`, `pwa.js`, `manifest.webmanifest` | Offline cache and home-screen install. Bump `CACHE_NAME` when a shared file changes, and list new files |
| `test/` | `smoke.test.js` (no browser needed) and `craft/` (page checks with Playwright, see `test/craft/README.md`) |
| `mathArcade-v1.0.0/` | An older copy of eight games, kept as it was |

## Checks

```
node --test test/smoke.test.js          # files, strings, names, rules that can be read without a browser
export NODE_PATH=$(npm root -g)         # the craft checks use a globally installed Playwright
node test/craft/hub.js                  # one of the page checks; the list is in test/craft/README.md
```

The page checks were run in Chromium only. Safari, Firefox, a real phone and a screen reader were not checked, and the French and Spanish were not read by a native reader.

## Publishing

This project is plain HTML, CSS, and JavaScript. No build step is required.

Deploy the repository root to any static host:
GitHub Pages, Netlify, Vercel, Cloudflare Pages, S3 + CloudFront, or a plain VPS.

## License

[CC BY-NC-SA 4.0](LICENSE) — source-available. Non-commercial use only. Credit `kikenandez` if you redistribute or build on this work.
