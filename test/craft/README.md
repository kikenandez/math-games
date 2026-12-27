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
node test/craft/log.js                   # the log page (report.html), empty and with saved games
node test/craft/docs.js                  # DESIGN.md's numbers against the sheet and the rendered pages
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
- Card lines (title, end, pause and settings cards of a game) are in `gamecard.js`; motion on the same cards is in `cards.js`.

## System style sheet (T4)

`node test/craft/system.js` opens `test/craft/specimen.html` (a test page, not part of the site) at 360, 600, 768, 1024 and 1280 px and compares 25 computed values per width with `DESIGN.md`, recomputes the six contrast pairs, and reads `arcade-system.css` for what it must not contain (gradients, loops, clipped text, colours outside the six tokens, shadows outside the focus ring, spacing off the scale). The step badges of the how-to are a numbered CSS piece, not icons, because an icon file carries no text; they arrive with the card (T12).

## Cards, dim, HUD numbers and new best (T5)

`node test/craft/cards.js [game-folder ...]` plays three games by default (Tape-lettre, Les tours, La grenouille), with and without reduced motion. The served `game.js` gets one extra line that exposes the game's own `gameOver()` and `state`, so a run ends through the game's own code with a chosen score. It checks that a card has the same box in its first frame and later, that only the dim fades (200 ms, opacity), that a HUD number starts the same 340 ms pop up and down, and that the tag and the burst appear only when a stored best above 0 is beaten, the burst under the card.

## The hub (T6, T7, T8, T10)

`node test/craft/hub.js` measures what the standing checks do not: the first screen against the proof's figures at the seven sizes, the headline's size, tile order with touch and with a mouse, the featured game on a first and on a return visit, progress lines, duplicate ids, a language picked on the chooser from hub to game and back, the chooser by keyboard, the sound button, the table of the games against the registry, the sentences that are held back, and the mark's four open bowls at 40 and 48 px.

`noregress.js --base=HEAD --skip=index.html` compares the 18 other pages with the previous commit while the hub itself is being changed.

## A game on the design system (T12)

`node test/craft/gamecard.js [game-folder ...]` (default: Tape-lettre; `--quick` for three sizes instead of seven) opens a migrated game in its four card states (title, end of a run, pause, settings) and on the play screen, at the seven sizes in three languages. Pause and settings are reached as a player reaches them (the P key, the settings button); the end of a run goes through the game's own `gameOver()`, exposed in the served copy as in `cards.js`. It reports, for the card: sideways scroll, text outside its box, the gold button whole on screen and hit at its centre, one gold button per screen, text sizes (14 px in the chrome row, 16 px for sentences), targets of 48 px that are 8 px apart, keyed strings, one-line buttons and labels at 360 px, one `h1`, focus on the gold button when a card opens after play, the same with the fallback faces and with text at 200%, contrast, the Tab order and the two-ring focus, Escape and P, a language change while a run waits, the settings, names in the accessibility tree, and the two end sentences. For the play screen: no chrome, no HUD piece over another or off screen, HUD text of 14 px or more, HUD buttons of 48 px with a name.

What a migrated page carries, beside the selectors above:

| Selector | What it is |
|---|---|
| `<html data-system="2">` | the page is on the design system; `data-lang-live` when it changes language without a reload |
| `.overlay` > `.card` | the one card; `.overlay.hidden` while the game is played |
| `[data-card="title" \| "end" \| "pause" \| "settings"]` | the part of the card for one state, `hidden` unless it shows; `data-heading` is the key of its heading; `data-escape` when Escape presses its gold button |
| `[data-card-heading]` | the card's `h1` |
| `[data-play]` | the HUD and anything else that belongs to the play screen: it cannot be reached while a card is up |
| `[data-best-tag]` | the "Nouveau record" tag, part of the end card and hidden until a stored best is beaten |
| `[data-sound]`, `[role=radiogroup]` | the sound button and the language chooser, inside the card's `.chrome` row |

`perf.js` now ends with the reference game's lines: its gold button painted and reachable within 2.5 s on the slow phone profile, the card's layout shift, and a press that starts the run.

`gamecard.js` keeps, per game, what differs from one game to the next (table `GAME` at its top): the ways a run
ends with the key of the sentence the end card shows for each, something that moves while a run goes (it must
stand still behind a card and go on after it), and the first HUD label in Spanish. A page that changes
language in place (`data-lang-live` on `<html>`) is checked for that on its pause card. A page that reloads to
change language is checked for the opposite: the chooser shows on the title card and not on the pause or
settings card, where a reload would lose the run. A game without a difficulty names a word of its own stored
settings and what they must hold after one press on each control (`setting`, `stored`).

Two pressable things closer than 8 px are counted with the card at its top and, when the card scrolls, at its
end. A control that has scrolled under the card's button bar is not close to the bar's buttons: it cannot be
pressed there.

## The play screen of a dense game (T13)

`node test/craft/playscreen.js [game-folder ...]` (default: Les tours) starts a run as a player does and
measures the HUD (everything marked `[data-play]`) between two waves and during one, at 360, 390, 600, 768,
1024 and 1440 px in three languages: parts that overlap, parts outside the screen, text under 14 px, labels
(Andika bold 14 px, sentence case, no tracking, Papier; Encre for a game listed in the `LABEL` table, whose
HUD keeps a light ground of its own), badge numbers (22 px), pressable parts under 48 px
high, and the canvas box (it must still fill the screen: the playfield is not moved or resized). For a game
listed in its `FIELD` table it also adds one line to the served `game.js` that returns where a player can put
a piece and where the field's switches are, and counts those whose centre is under a HUD part. The count per
width may not be higher than it was on `main` before the game was rebuilt (the `today` numbers in the table,
measured with the same line).

## The log page (T17)

`node test/craft/log.js [--quick]` opens `report.html` with no saved game and with the letter games' part of
the saved-data fixture (`fixture.js`, shared with `saves.js`: ten runs of Tape-lettre, two of La caisse, one of
L'abeille a dit, in the shape the games write), at the seven sizes in three languages: sideways scroll, text
outside the screen or cut by its box, a label on top of its value, pressable things (48 px, overlaps), the list
that becomes a table, every keyed element against the table, the names (title, one h1, the three games, the
way back, table captions and column headers), the words the page does not say, the "not a diagnosis"
sentence, the figures and rows against the fixture, a French page in a browser set to en-US, a date of
another year, the change of language in place, contrast, Tab stops and the skip link, text at 200%, damaged
saved data, and the page without JavaScript. The page checks above (`responsive.js`, `contrast.js`,
`focus.js`, `page.js`) can be given `report.html`; their lines about tiles and the gold button are the hub's
and do not apply to it.

## The design document (T18)

`node test/craft/docs.js` reads `DESIGN.md` and compares what it states with what ships: the six colours and
the contrast ratios written beside them, the font stacks and fallback faces, the type scale (16 tokens at four
widths, on the specimen, the hub and Tape-lettre's cards), outlines, radii, the slab, targets and the card's
width, the breakpoints of the sheet, the hub's first screen at the seven sizes (headline, featured frame,
picture, the gold button's lower edge, tile columns and widths, the first row), and the times of the motion
table. It prints each disagreement and their count, which must be 0. A sentence of the document that the check
can no longer find stops it with a message, so a number cannot leave the check by being reworded.
