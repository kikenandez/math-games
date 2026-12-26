# Craft checks

Scripts that measure the pages against the design plan's standing checks (C1 to C16). They are not loaded by
any page and are not in the service worker's list.

Run from the repository root, with the Playwright that is installed globally on the machine:

```
export NODE_PATH=$(npm root -g)
node test/craft/responsive.js            # C1 layout at seven sizes, C11 touch targets
node test/craft/contrast.js              # C2
node test/craft/focus.js                 # C3
node test/craft/motion.js                # C4
node test/craft/perf.js                  # C5, throttled phone profile, median of 5
node test/craft/lang.js                  # C6, rendered lines (table lints are in test/smoke.test.js)
node --test test/smoke.test.js           # C7
node test/craft/noregress.js             # C8, 114 renders against the merge base with origin/main
node test/craft/page.js                  # C9 scripts off, C12 names, C13 text at 200%, C14 third parties, C16 glyphs
node test/craft/sw.js                    # C10
node test/craft/saves.js                 # C15
```

Each script prints one line per check, `C1 PASS <what>: <measured>` or `C1 FAIL …`, and exits 1 if a line failed.
Most take page paths as arguments (default `index.html`). `noregress.js` and `sw.js` take `--base=<ref>`;
`noregress.js` also takes `--skip=<page>,<page>` for the pages a change touches on purpose and `--out=<dir>`
to keep the pictures of renders that differ.

Sizes: 360x800, 390x844, 600x960, 768x1024, 1024x768, 1280x800, 1440x900. Languages: fr, en, es. Font states:
web fonts loaded, and every font request aborted so that the fallback stacks paint.

## What the scripts look for in a page

| Selector | What it is |
|---|---|
| `[data-primary]` | the one gold button of a screen |
| `.tiles` / `.tile` | a shelf's grid and a game tile (a link) |
| `.featured`, `.featured .pic`, `.featured .fname` | the featured game, its picture, its name |
| `.tname` | a game's name on a tile |
| `[role=radiogroup]` with three `[role=radio]` | the language chooser |
| `.skip` | the skip link, first stop of the Tab order |
| `.fine` | small print, held to 4.5:1 instead of 7:1 |
| `[data-k]` | an element whose text comes from the keyed string table `window.MathArcadeStrings` |

A page that does not carry a selector fails the lines that need it. That is the case of today's hub: the
baseline of these checks on `main` is in the pull request that added them.

## Limits

- Chromium on one machine. No real phone, tablet or screen reader.
- `noregress.js` drives each page with a virtual clock and a seeded `Math.random`, and renders a differing
  pair again, up to four times, before it counts: a few games race their fonts or their first frame.
- Canvas text and canvas contrast are not measured.
- Card lines (title, end, pause and settings cards of a game) arrive in `cards.js` with the first migrated game.

## System style sheet (T4)

`node test/craft/system.js` opens `test/craft/specimen.html` (a test page, not part of the site) at 360, 600, 768, 1024 and 1280 px and compares 25 computed values per width with `DESIGN.md`, recomputes the six contrast pairs, and reads `arcade-system.css` for what it must not contain (gradients, loops, clipped text, colours outside the six tokens, shadows outside the focus ring, spacing off the scale). The step badges of the how-to are a numbered CSS piece, not icons, because an icon file carries no text; they arrive with the card (T12).

## Cards, dim, HUD numbers and new best (T5)

`node test/craft/cards.js [game-folder ...]` plays three games by default (Tape-lettre, Les tours, La grenouille), with and without reduced motion. The served `game.js` gets one extra line that exposes the game's own `gameOver()` and `state`, so a run ends through the game's own code with a chosen score. It checks that a card has the same box in its first frame and later, that only the dim fades (200 ms, opacity), that a HUD number starts the same 340 ms pop up and down, and that the tag and the burst appear only when a stored best above 0 is beaten, the burst under the card.

## The hub (T6, T7, T8, T10)

`node test/craft/hub.js` measures what the standing checks do not: the first screen against the proof's figures at the seven sizes, the headline's size, tile order with touch and with a mouse, the featured game on a first and on a return visit, progress lines, duplicate ids, a language picked on the chooser from hub to game and back, the chooser by keyboard, the sound button, the table of the games against the registry, the sentences that are held back, and the mark's four open bowls at 40 and 48 px.

`noregress.js --base=HEAD --skip=index.html` compares the 18 other pages with the previous commit while the hub itself is being changed.
