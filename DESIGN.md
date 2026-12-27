# Math Arcade: design system

In force since the rebuild of December 2026: the hub, the card of the 17 games and the log page. Read it before changing how a page looks, reads or moves.

The numbers here are what ships. `node test/craft/docs.js` reads this file and compares its colours, contrast ratios, type scale, breakpoints, tile columns, first-screen table and motion times with the style sheet and the rendered pages; it must print 0 disagreements. A change to `arcade-system.css` that moves one of them changes this file in the same commit.

The words of the site are not here. Every string is keyed, in French (the source), English and Spanish, in `strings.js` and in each game's own `strings.js`.

Out of this system's reach: game mechanics, canvas art and difficulty. A playfield keeps its own palette and its own drawing.

Not done: font files served from this site. The pages ask Google Fonts for Lilita One and Andika, so the site says that scores are not sent anywhere, and does not say that nothing is sent.

## 1. The idea in three lines

- **Every game is its picture.** A game is shown by its own code-drawn scene and called by the thing in it. That picture is its tile on the hub, the emblem on its title and end cards, and its image on paper.
- One paper ground, one ink, one gold button. Nothing decorates that is not a game's own art.
- Nothing moves until the player touches something.

It must never feel like a test.

What is specific to this site: **one bowl-and-stem shape placed four times makes b, d, p and q.** It is the brand mark, it opens the Lettres shelf, and it explains the letter games to adults. It appears in those three places and nowhere else.

## 2. Colour

| Token | Hex | Role |
|---|---|---|
| `--papier` | `#fff4dc` | Ground of the hub and of the log page. Ground of every card in every game. |
| `--encre` | `#0a0e1e` | All text, all outlines, the slab under every pressable piece. 17.6:1 on Papier. |
| `--encre-douce` | `#3a4160` | Secondary text only: captions, the featured label, the device mark, fine print. 9.1:1 on Papier, 7.9:1 on Creux. |
| `--jeton` | `#ffd24d` | The one accent. Encre on Jeton is 13.3:1. |
| `--stylo` | `#1c39b0` | Links and the focus ring. 8.5:1 on Papier. |
| `--creux` | `#f3e4bd` | Inset areas: how-to steps, stat chips, table head, the figure, the settings strip. Encre on Creux is 15.2:1. |
| `--fond` (one per game) | from the game's existing `:root` | The flat field behind the game's scene on its hub tile, and the dim behind its cards (88% opaque). No text ever sits on it. |

Rules:

- **Jeton is allowed** as a fill behind Encre on: the single primary button of a screen; the current segment of the language chooser; the brand mark; the "Nouveau record" tag; the target letter chip in a how-to demo.
- **Jeton is forbidden** as text or as a line on Papier (1.3:1), on a heading, on a border, as decoration, and on a second button on the same screen.
- **No red and no pink in the chrome.** Red is the teacher's pen. No card, chip, label or message is red or pink; a state is never told by green against red. The canvases keep their own colours.
- **No transparency for text.** Text is Encre or Encre douce, nothing between.
- **No gradients, no glows, no pattern or picture behind text.**
- Text contrast: 7:1 or more for anything a player reads; 4.5:1 is the floor for anything at all. Outlines and focus: 3:1 or more against what they sit on.
- State is carried by a word or a shape first, colour second.
- With `prefers-contrast: more`, Encre douce becomes Encre and Creux becomes Papier with a 2 px Encre outline.

Why these: Papier and Encre are the site's own `--paper` and `--ink`, and the pair Bid Challenge proved most legible; a cream ground is what the British Dyslexia Association's style guide asks for. Jeton is already the most shared accent across the games. Stylo is the blue ink a French pupil writes in.

## 3. Type

| Role | Family | Rules |
|---|---|---|
| Display | **Lilita One** (one weight) | **Capitals only** (set by the style sheet, the source text stays in sentence case). Tracking 0.03 em. Line height 1.1. Used for: the wordmark, game names, button labels (three words at most), numbers on stat chips and in the HUD. Never for a sentence. Never in lowercase. Set with `font-weight: 700` and `font-synthesis: none`. |
| Text | **Andika** 400 and 700 | Sentence case. Tracking 0. Line height 1.5 (1.25 for headings). Used for everything else. `font-synthesis: none`: there is no 500 or 600, and no italic is ever asked for. |

Stacks, and what paints before the web fonts arrive:

```
--display: "Lilita One", "Display fallback", sans-serif;
--text: Andika, "Text fallback", "Text fallback 2", Verdana, Tahoma, "Noto Sans", "DejaVu Sans", sans-serif;

@font-face {
  font-family: "Display fallback";
  src: local("Arial Bold"), local("Arial-BoldMT"), local("Liberation Sans Bold"),
       local("LiberationSans-Bold"), local("Roboto Bold"), local("Roboto-Bold");
  font-weight: 700;
  size-adjust: 86%;
}
@font-face { font-family: "Text fallback"; src: local("Verdana"), local("DejaVu Sans"), local("DejaVuSans"); font-weight: 400; size-adjust: 91%; }
@font-face { font-family: "Text fallback"; src: local("Verdana Bold"), local("Verdana-Bold"), local("DejaVu Sans Bold"), local("DejaVuSans-Bold"); font-weight: 700; size-adjust: 85%; }
@font-face { font-family: "Text fallback 2"; src: local("Roboto"), local("Roboto-Regular"); font-weight: 400; size-adjust: 105%; }
@font-face { font-family: "Text fallback 2"; src: local("Roboto Bold"), local("Roboto-Bold"); font-weight: 700; size-adjust: 108%; }
```

- Until Andika arrives the text is drawn in a face of the device scaled to run as wide as Andika, so that lines break in the same places and nothing moves when the web font replaces it. Measured against Andika on the hub's own sentences: DejaVu Sans 91% (bold 85%), Roboto 105% (bold 108%). Verdana is given DejaVu's figures, which was not measured.
- The display fallback is a local bold sans drawn at 86% so that the longest name word still fits its tile. Rendered with Liberation Sans Bold (the metric twin of Arial Bold, the only one of the six on the machine that rendered it): text outside its box 0 at all seven widths in French, English and Spanish; tightest slack 6.6 px.
- An older stack ("Arial Rounded MT Bold", "Arial Black", Verdana) was withdrawn: with a bold fallback at full size "PARACHUTISTES" measured 158.7 px in a 144 px box.
- Web fonts are loaded with `font-display: swap`, so the fallback paints at once and no label is ever invisible.
- **Never seen by the checks:** Arial Bold itself (Windows, iPad, Mac), Roboto Bold through `local()` (Android), Verdana and Tahoma for the text stack. Roboto was rendered by loading it by link under its own name, at full size: at 360 px "PARACHUTISTES" is 149 px in a 144 px box; at 86% that is 128 px (computed, not rendered). `test/craft/page.js` (C16) checks which family painted each text; no real device was checked.

### Scale (exact, as rendered)

| Token | Under 600 px | 600 to 767 | 768 to 1279 | From 1280 px | Used for |
|---|---|---|---|---|---|
| `--t-h1` | Andika **400**, 28 / 1.25 | 400, 40 / 1.2 | 400, 40 / 1.2 | 400, 56 / 1.15 | The hub headline. Regular weight, not bold (see below). 24 em at most under 1280 px, no limit from 1280 px; `text-wrap: balance`; "b, d, p, q" never breaks. Two lines at most at every width. |
| `--t-sub` | 18 / 1.5 | 18 / 1.5 | 18 / 1.5 | 22 / 1.4 | The sub-headline. Each of its two sentences is an unbreakable unit when it fits the line (each sentence is an `inline-block`); `text-wrap: balance`; 34 em at most under 1280 px. |
| `--t-h2` | 700, 24 / 1.25 | 700, 28 / 1.25 | same | same | Shelf headings, the adults' heading. |
| `--t-h3` | 700, 20 / 1.25 | 700, 22 / 1.25 | same | same | Sub-headings of the adults' section, the settings heading. |
| `--t-step` | 700, 18 / 1.25 | 700, 20 / 1.25 | same | same | Title of a how-to step: the size of the sentence under it, in bold. |
| `--t-body` | 18 / 1.5 | 18 / 1.5; **20 / 1.5 inside a card** | same | same | Every sentence a player reads. |
| `--t-fine` | 16 / 1.5 | same | same | same | Captions, the practice note on a card, the licence line. |
| `--t-label-l` | 700, 16 | same | same | same | The featured label, the language codes, the back control, the "Nouveau record" tag. |
| `--t-label` | 700, 14 / 1.3 | same | same | same | Device mark, chip labels, HUD labels, the step badge number. Sentence case, no tracking. |
| `--d-wordmark` | Lilita 20 / 1.1, two lines | Lilita 24 / 1.1, one line | same | same | Beside the mark. |
| `--d-name` | Lilita 18 / 1.15 | Lilita 18 / 1.15 | Lilita 20 / 1.15 | same | Game name on a tile. One or two lines, never broken inside a word with the web font. |
| `--d-featured` | Lilita 24 / 1.1 | Lilita 24 / 1.1 | Lilita 32 / 1.1 | same | Name of the featured game. |
| `--d-title` | Lilita 24 / 1.1; **22 under 375 px** | Lilita 40 / 1.1 | same | same | Game name on its title card; the end card's title. |
| `--d-button` | Lilita 24, face 56 px high | Lilita 24, face 56 | Lilita 28, face 64 | same | Primary button. With its slab the piece is 62 or 70 px high. Side padding 24 px. |
| `--t-button` | Andika 700, 18 / 1.3, face 48 px high | same | same | same | Plain buttons (export, import, sound, support). Side padding 16 px. |
| `--d-number` | Lilita 22 / 1.25 | Lilita 26 / 1.25 | same | same | Stat-chip numbers. HUD numbers: 22 px. |

Why the headline is regular: Andika's a is single-storey and leans a little. In bold, "avec" read as a word set in italics inside a bold line; in regular it does not, and regular is the weight in which the four letters differ most (q against a mirrored p: 66% overlap at 400, 82% at 700). Bold stays for h2, h3, labels and buttons. 126 OpenType feature tags were tried on Google's Andika (ss01 to ss20, cv01 to cv99, salt, zero, pnum, onum, smcp, liga, locl): none changes a glyph, so there is no double-storey a to switch on.

Floors, for ages 6 to 99 and over:

- Nothing a player must read is under **14 px**. Sentences are never under **16 px**; the normal size is 18.
- Prose lines stop at **34 em**.
- Sentences are aligned left, never justified. Only a single-line name or a button is centred.
- No italics. No underline except on links (2 px thick, 4 px under the text). Bold is the only emphasis.
- No capitals for a sentence, in either family.
- Sizes are set in `rem`; the page must still work at 200% browser zoom.

### Figures and signs

- Andika: lining, tabular. Lilita One: lining, proportional. A number that changes sits right-aligned in its chip.
- **Thousands separator: the no-break space U+00A0, in both families.** The narrow U+202F is 0.13 em in Andika (2.4 px at 18 px) and 0.09 em in Lilita One: "11 111" read as "11111". U+00A0 is 0.27 em in Andika (4.8 px at 18 px) and 0.19 em in Lilita One.
- Number formats follow the page language, not the browser: FR 1 280 and 0,9 s; EN 1,280 and 0.9 s; ES 1280, 11 111 and 0,9 s.
- **The hyphen inside a Lilita One name is drawn at 55% of its width** (`transform: scaleX(.55)` on a span around it, side margins −0.11 em). Lilita One's hyphen is 0.53 em, longer than its en dash (0.47 em): "TAPE-LETTRE" read as "TAPE – LETTRE". The span is added by the script that prints a name, never typed into a string.
- Typed signs: × ÷ − ± = % are in both fonts. **≠ ≤ ≥ ↔ → ← ▶ ◀ ♥ ✓ ⚙ ★ are not**: draw them as SVG or do not use them. Emoji are not used as icons.

### Typeface checks

Recorded on 2026-12-26 from text rendered in Chromium with the families loaded from fonts.googleapis.com. No font file was saved.

| | Lilita One | Andika |
|---|---|---|
| Licence | SIL Open Font License 1.1. Reserved font name: "Lilita". | SIL Open Font License 1.1. Reserved font names: "Andika", "SIL". |
| Self-hosting note | Under the OFL a subset is a modified version and may not carry a reserved name unless the copyright holder allows it. Serve the files as Google serves them, or settle this before subsetting. | Same. |
| French, Spanish | All letters, « », ’, ¿ ¡, U+00A0 and U+202F present. U+2010, U+2011 and U+2009 are **not** in the file. | Same. |
| b d p q | Capitals unmistakable. Lowercase: d is a 90% match for a mirrored b. Hence capitals only. | Four different drawings. 400: d against mirrored b 77%, q against mirrored p 66%, q against b turned 76%. 700: 78%, 82%, 87%. |
| I l 1 | I against l 39% | 400: I against l 8%, 1 against l 10%. 700: 22% and 15%. |
| 0 and O | 81% | 400: 39%. 700: 56%. |

Compared and not taken, as text faces with a regular and a bold: Atkinson Hyperlegible Next 700 (mirror pairs up to 97%, slashed zero), Lexend 700 (99%), Nunito 800 (96%), Comic Neue (400: 79%, 700: 87%), Shantell Sans (400: 69%, 700: 81%, eccentric forms). About 80 Google families were ranked by the same measure; none with both weights beats Andika 400. The figures are pixel comparisons of glyphs at 150 px. They rank families; they are not a legibility study.

## 4. Shape and layout

### One spacing scale

**4, 8, 12, 16, 24, 32, 48, 64.** Every margin, padding and gap of the system sheet is one of these (`test/craft/system.js` reads them from the sheet that ships, leaving out automatic margins). Lengths that are not spacing and are therefore not on the scale:

- outlines: 2 px and 3 px;
- **the slab: 6 px** under every level 2 piece (it is part of the piece, not a margin); the figure in the Lettres shelf has 6 px under it so its edge lines up with the faces of the tiles beside it;
- type sizes and line heights (section 3);
- fixed component sizes: targets 48 px; button faces 56 and 64 px; the mark 32, 40 and 48 px; the emblem 96 and 144 px; a how-to demo 64 px; letter chips 24 by 32 px; the step badge 24 px; icons 20 and 24 px; the picture column 403 px and the button widths 352 and 240 px of the featured frame; the card 640 px; the table 720 px;
- the link underline (2 px, 4 px under the text) and the focus ring (3 px at 3 px).

### Levels

| Level | What | Outline | Radius | Depth |
|---|---|---|---|---|
| 3 | A card over a playfield: title, end, pause, settings | 3 px Encre | 24 px | None. Its outline and the dimmed field behind it set it apart. (Until the after-build review it had a static shadow, `0 8px 0` and `0 14px 0`; that was the one decoration the review removed, see below.) |
| 2 | Anything you press: buttons, game tiles, the language chooser | 3 px Encre on the face | 14 px; full pill for the chooser | **Slab and face.** The piece is an Encre block with 6 px of padding at the bottom; its face (Papier or Jeton, outlined) sits on top. Pressed, the face moves down 6 px by `transform`, 120 ms, ease-out, and covers the slab. The slab does not move and no shadow is animated. |
| 1 | Anything that only informs: chips, how-to steps, tables, the figure, the settings strip, the tag | 2 px Encre | 8 px | none |
| Frame | The featured game on the hub | 3 px Encre | 24 px | none: it is not pressed as one piece. The picture and the gold button inside it are both links to the game; only the button has a slab. |

- **A hard lower edge means "you can press this".** Nothing that cannot be pressed has one, and nothing has a shadow: the card lost its static shadow in the after-build review, because it was the one hard edge on the site that could not be pressed, and on the dimmed field it was barely seen. The card gained 8 px of height on a phone and 14 px from 600 px.
- Targets: 48 by 48 px or more (measured: 0 smaller at all seven widths). The segments of the chooser touch each other (each 48 by 48, 2 px Encre between two). A text link has a 48 px high box.
- One primary button per screen, in Jeton. Every other button is Papier.
- Focus: `outline: 3px solid` Stylo at `outline-offset: 3px`, and a 3 px Papier ring inside it (`box-shadow: 0 0 0 3px`), on every focusable thing.

### Page

- Breakpoints: **600, 768, 1024, 1280.** 360 px is the narrowest supported width; 375 px switches two details (tile side padding, the mark in a card's chrome row).
- Content column 1200 px at most. Page padding 16 px under 600 px, 24 px to 1023 px, 32 px from 1024 px.
- Header: mark, wordmark, (from 1024 px) the link to the adults' section at 18 px, the language chooser. Padding 12 px above and below under 600 px, 16 px from 600 px. Mark 40 px under 600 px, 48 px from 600 px, 8 or 12 px from the wordmark. Under 1024 px the adults' link is the last line of the first block, under the hint.
- Order of the hub: header; headline and sub-headline (8 px apart); the featured frame (16 px below, 24 px from 600 px); the hint (16 or 24 px below); the three shelves; the adults' section; the footer.

### The first screen at each width

Measured on the built hub in French, on a first visit, with a touch screen under 1024 px and a mouse from there (`test/craft/docs.js`). The gold button is on top at its centre in every case, in French, English and Spanish (`test/craft/responsive.js`); headline lines: 2 at most everywhere.

| Viewport | Headline | Featured frame | Gold button, lower edge | Tiles in the first screen (French) |
|---|---|---|---|---|
| 360 x 800 | 28 px, 2 lines | Stacked. 328 x 355; picture 322 x 196 | y 568 (English 595: its sub-headline takes 3 lines) | Calcul heading at the foot; row 1 begins at y 791 |
| 390 x 844 | 28 px, 2 lines | Stacked. 358 x 373; picture 352 x 214 | y 586 | Row 1 begins at y 809 |
| 600 x 960 | 40 px, 2 lines | **Sideways.** 552 x 184; picture 300 x 178 on the left (55%) | y 439 | 3 columns of 173; row 1 whole (660 to 812), row 2 begun |
| 768 x 1024 | 40 px, 2 lines (1 in English and Spanish) | Sideways. 720 x 240; picture 393 x 234 | y 468 | 3 columns of 229; row 1 whole (662 to 850), row 2 begun |
| 1024 x 768 | 40 px, 1 line | Sideways. 960 x 246; picture column fixed at 403 px (picture 403 x 240); the game's sentence shows; button 352 px wide under the words | y 426 | 4 columns of 228; row 1 (568 to 779): its names are whole (they end at y 738), its "Sur ordinateur" line is under the fold |
| 1280 x 800 | 56 px, 1 line | **Band.** 1200 x 246; picture 403 x 240; words in the middle; button 240 px wide at the right, centred on the frame's height | y 377 | 6 columns of 187; row 1 whole (588 to 775) |
| 1440 x 900 | 56 px, 1 line | Band, same | y 377 | 6 columns; row 1 whole, row 2 begun |

- Under 600 px the frame is stacked: picture across the frame with a 3 px Encre line under it; then, in 12, 16, 16 px of padding, the label, the name, and the button across the full width 12 px below.
- From 600 px the frame lies on its side: `grid-template-columns: minmax(0, 55%) minmax(0, 1fr)`; a 3 px Encre line at the picture's right; the words in 16 px of padding; the button at the bottom of the words' column.
- From 1024 px: `grid-template-columns: 403px minmax(0, 1fr)`; padding 16 px 24 px; the sentence (18 / 1.5, 34 em at most) 8 px under the name; the button 352 px wide.
- From 1280 px the words' column is itself a grid, `minmax(0, 1fr) 240px`, 32 px apart, centred vertically, padding 16 px 32 px 16 px 24 px.
- **A two-column hero (headline at the left, a 406 px frame at the right) was drawn and withdrawn.** At 1280 x 800 it put the gold button at y 585 and the first row of tiles at 687 to 871: no tile whole in the first screen. The band shows the button at y 377 and a whole row of six.
- At 375 x 553 (a small iPhone's visible area) with the web fonts, the picture and the name are whole and 38 px of the button's face are in view (its upper edge at y 515); with the web fonts refused and the width-matched fallback faces painting (DejaVu Sans on the machine that measured it), the layout is the same to the pixel.
- With ~80 px of browser bars at 1024 x 768 the names of row 1 (ending at y 738) are cut. Stated, not solved.

### Shelves and tiles

- Three shelves: Calcul (11), Lettres (the figure and 4), Autres jeux (2). 32 px above each shelf; the first is 16 px (24 px from 600 px) under the hint.
- Shelf heading (h2) and its line: stacked under 768 px; on one row from 768 px, on a shared baseline, 24 px apart. The line is balanced and stops at 34 em.
- **Tile columns are fixed per breakpoint, not auto-fill: 2 under 600 px; 3 from 600 px; 4 from 1024 px; 6 from 1280 px.** Gap 12 px across and 16 px down under 600 px; 16 px across and 24 px down from 600 px; the grid starts 12 px (16 px from 600 px) under its heading. Tile widths measured: 158 (360), 173 (390), 173 (600), 229 (768), 228 (1024), 187 (1280 and 1440).
- The widest name word of the three languages fits its tile at all seven widths with the web font: tightest slack 5.7 px ("PARACAIDISTAS" at 360 px); with the display fallback 6.6 px. `overflow-wrap: break-word` is the last resort and was never used in the renders.
- A tile: one link, level 2. Picture 5 to 3 edge to edge with a 3 px Encre line under it; then a text box with 8 px of padding (4 px at the sides under 375 px), the name, and 4 px under it the device mark when there is one. The tiles of a row share the height of the tallest.
- On a touch device the computer-only tiles are last in their shelf: the script moves them in the document, so reading order, focus order and visual order agree; without scripts, registry order (`test/craft/hub.js`).
- Under the Calcul, Lettres and Autres jeux grids on a touch device: the note about "Sur ordinateur", 16 px below.

### The Lettres shelf and the figure

- **The mirror-letters figure is the first cell of the Lettres grid and spans two columns.** The grid then reads: figure, then tiles (2 columns: the figure alone on its row; 3: figure and one tile; 4: figure and two tiles; 6: figure and four tiles, one row).
- The figure is level 1 on Creux, padding 16 px, 12 px between its three parts: the four shapes, the four letters, the caption. Each shape is drawn in a box 48 px wide and 112 px high; b and d stand on the line and p and q hang from it, so the four bowls sit in one row as they do in a word. Under each shape its letter in Andika 400 at 32 px. Caption at 16 px in Encre douce.

### The adults' section and the footer

- 48 px under the last shelf, a 3 px Encre rule, 32 px, then the h2.
- **One column under 1024 px; two columns from 1024 px**, 64 px apart: left, "Ce qu'il faut", "Ce qu'on y travaille" and the table of the 17 games; right, the letters block with the figure again, what the site records, keeping scores, sending the link, and the settings strip. Each h3 is 32 px under what precedes it (24 px for the first); paragraphs 8 px apart, 34 em at most.
- The table: 720 px at most, level 1, cells padded 8 px 12 px, head on Creux, first and last columns never wrap. **Under 600 px each game is a stacked block** (name in bold, what it practises, the screen in Encre douce) and the caption becomes the head row.
- Plain buttons (export, import): level 2 on Papier, stacked 12 px apart under 600 px, side by side 16 px apart from 600 px. The settings strip: level 1 on Creux, 16 px of padding, 32 px above it.
- Footer: 48 px above, a 2 px Encre rule, 24 px, the credit line, the licence line at 16 px, the support button 16 px below; 48 px under it.

## 5. Components the games inherit

A game page has one overlay with one card, `main.card`, holding a chrome row, the emblem and name, and one `section[data-card]` per state (`title`, `end`, `pause`, `settings`, and a game's own, such as a card before each level). `game-shell.js` shows one section at a time (`MathArcadeShell.showCard(name)`); each section has one `[data-primary]` button. Checks: `test/craft/gamecard.js`, `cards.js`, `playscreen.js`.

| Component | Rule |
|---|---|
| Card (level 3) | Width `min(100vw - 32px, 640px)`. Padding 16 px under 600 px (the page around it 16 px), 32 px from 600 px. Papier, Encre text. Order: chrome row, emblem and name, one line, how-to, rule line, practice note, primary button. On an end card: chrome row, emblem and title, what happened, three chips, the tag when earned, primary button, the log link. Height at most the viewport less 40 px (62 px from 600 px); beyond that the card scrolls inside. |
| Primary button of a card | **Under 600 px it is fixed to the foot of the card** (`position: sticky; bottom: 0`) on Papier with a 2 px Encre line above it, padding 12, 16, 16 px: it is in view however long the card is. From 600 px it is in the flow, 24 px under the note. When the card scrolls, a line above the button says so (`data-scrolls`, set by the shell). Always "Jouer" on a title card, "Rejouer" on an end card. |
| Chrome row | Inside the top of the card, one line: the back link at the left; at the right the sound button (48 by 48, level 2) and the language chooser, 8 px apart. **The back link is the word alone ("Jeux", "Games", "Juegos") under 375 px; the mark at 32 px and the word from 375 px.** Measured at 360 px: one line in three languages, 48, 32 and 31 px free between the link and the sound button; at 390 px with the mark: 38, 22 and 21 px. Shown only while a card is up. Never over a playfield. |
| Emblem and name | **The emblem sits beside the name at every width.** Emblem 96 px wide with a 2 px outline and 8 px radius (100 by 62 on screen), 12 px from the name, 16 px under the chrome row; from 600 px 144 px wide (148 by 90), 16 px from the name, 24 px under the chrome row. Name at `--d-title`. At 360 px the name has 178 px: all 51 names (17 games, three languages) sit beside the emblem at 22 px, widest word 169 px ("PARACAIDISTAS"); 47 on one line, 4 on two. If a later name did not fit, the name wraps under the emblem (`flex-wrap`); nothing is clipped. |
| Picture box | **Always 5 to 3**, the ratio the 17 scenes are drawn in. A scene is never cropped and never letterboxed. The box takes its width and derives its height (`box-sizing: content-box` under its outline). |
| Game tile, featured frame, device mark | Section 4. Device mark: the computer icon (20 px), 8 px, the words in `--t-label`, Encre douce; on the 6 computer-only tiles, on every device. |
| Name | Lilita One, capitals, **one colour** (Encre). No two-tone titles. |
| How-to | Three steps, each level 1 on Creux, numbered by a 24 px Encre badge (the number is not in the string). **Under 480 px: three rows** 8 px apart, padding 8 px, a 64 px demo box at the left, the title and the sentence at the right. **From 480 px: three tiles in a row**, the demo across the top; from 600 px 16 px apart with 12 px of padding. Games that have no step tiles today (Le serpent) or two (Les parachutistes) keep that number. |
| Stat chip (level 1) | Creux; label in `--t-label`, then the number in `--d-number`, right-aligned. Three in a row, 8 px apart (16 px from 600 px), padding 8 px (12 px). |
| Tag "Nouveau record" | Jeton, level 1, Andika bold 16 px, padding 4 px 8 px, 12 px under the chips. Only when a stored best above 0 has been beaten. It is part of the card from the card's first frame. |
| HUD | **A game's HUD keeps its own ground, outline and place** (it belongs to the playfield). The system changes only its text: label in Andika bold 14 px, sentence case, no tracking, Papier at full opacity; number in Lilita One 22 px; any other HUD text 14 px or more. Section 5.1 says what that costs in Les tours. |
| Settings panel | Level 3 card; heading "Réglages"; options as plain buttons that state their value ("Son : activé"). |
| Language chooser | A radio group of three segments, FR EN ES, 48 by 48 px each, Andika bold 16 px, 2 px Encre between two; the current one is Jeton; each has its full name as accessible name. No flags. |
| Featured game without a script | Both first-visit variants are in the HTML; a media query shows Le camion when `(hover: hover) and (pointer: fine)` and La grenouille otherwise. On a return visit a script placed straight after the frame puts the last game played there before first paint. Checked by `test/craft/hub.js`. |
| A card raised in play | A card that a game raises over a running game (the end of a run, a card between two levels) takes no tap and no key press for 500 ms, so a tap meant for the game does not press the card's button. Pause and settings, which the player asks for, answer at once. |
| Log page | `report.html`. The chrome row of a card as its header, a notice on Creux that the figures are not a diagnosis, then for each letter game four figures (level 1) and its last eight games: a list of level 1 blocks, each value beside its label, until the page is 40 rem wide; a table with a head on Creux from there. `test/craft/log.js`. |
| States | Title, playing, paused, game over, new best, empty log. Each has its keyed strings. Loading: the page is static and has none. Error: only the import messages. |

### 5.1 The dense case: Les tours in play

Les tours has the most on its play screen: five badges, two buttons, the next wave's numbers and a row of towers.

- **From 1024 px** the column at the right of the field is kept (it is beside the field, not over it); its two buttons are 48 px high.
- **Under 1024 px** the two buttons share one row at the right, 8 px under the badges (y 144 under 600 px, where the five badges take two rows; y 80 from 600 px), Turbo beside the wave button. The next wave's numbers are one strip under the field, 8 px above the towers.
- Why not over the field: measured on the game's own grid (centres of the places for a tower under a HUD part, between two waves), the page before the rebuild hid 5 places at 360, 390 and 600 px and 2 at 768 px, and a first drawing that kept the numbers at the top right would have hidden 5 at 360 px and 10 at 390 px, with Turbo over the first gate's top switch. As built: 0 places and 0 switches hidden at six widths (`test/craft/playscreen.js`).
- Text under 14 px: 19 nodes before (labels at 10 and 11 px in tracked capitals, costs at 11 px, the next wave at 12 px), 0 now. Overlaps between HUD parts: 0 in three languages.
- The game's own badge ground is kept (not Papier): a Papier slab over this playfield would be chrome over a playfield.
- Two colours of the HUD changed for contrast, text only where possible: the Turbo button's words are ink on a flat orange (7.9:1; white on the old orange-to-pink was about 2:1), and a button that cannot be pressed now (the wave while it runs, Turbo between waves) keeps Papier words on the dark panel with a dashed outline instead of fading its words.
- **A HUD on a light ground (Le camion).** The rule says "Papier at full opacity" because 13 of 17 HUDs are dark. Le camion's badges keep their cream ground, so their labels are Encre at full opacity (17.6:1), which is what the rule is for: no faded label. Its level number keeps its orange, darkened from #ff6b3d (2.6:1 on the cream) to #8f300d (7.4:1). `playscreen.js` lists such a game in its `LABEL` table.
- The other HUDs took the same text rule, each measured by `playscreen.js`. Where a HUD could not hold it without moving or resizing the playfield, the playfield was left as it was: several fields are still wider than a phone.

## 6. Imagery

Everything is drawn in code. No photographs, no generated images, no people.

- **Game scene:** the existing SVG of each game, unchanged, on a flat `--fond`. Text inside a scene is set to the display stack by the style sheet. Words inside the scenes are keyed strings.
- **The one shape:** a bowl and a stem. In a 48 by 72 box: a circle of radius 13 centred at (27, 50.5) and a vertical stem from (9.5, 6) to (9.5, 68), stroke 9, no fill, Encre. As drawn it is b; mirrored it is d; flipped it is p; turned half a turn it is q.
- **Brand mark, the block:** a Jeton square with corners of radius 11 on a 48 px box and a 3 px Encre outline, carrying the shape four times: b d above, p q below (in the 48 px box each is a circle of radius 3.9 and a stem of 16.7, stroke 3.2). Static. Sizes used: 48 px (header from 600 px), 40 px (header under 600 px), 32 px (a card's chrome row from 375 px). **Under 32 px (the tab icon) the block carries the shape once, as b,** with a heavier outline: at 24 and 16 px the four shapes close up. It replaced a gold disc with a 6, which read as an age label.
- **Mirror-letters figure:** section 4.
- **Icons:** sound on, sound off, the computer of the device mark, settings, keyboard, the four arrow keys. 24 px on a 48 px target (20 px in the device mark), 2.5 px Encre stroke, round joins.
- **Link preview:** Open Graph image 1200 x 630, favicon (SVG and 32 px PNG), manifest icons 192 and 512, Apple touch icon 180. All carry the mark.

## 7. Voice

1. Say what the hand does and what the eye sees. A verb and a thing on the screen, in *tu*. One instruction per sentence, twelve words at most for a player.
2. Never mark the player. No "erreur", "raté", "faux", "manqué", "mal", "trop de". The end of a game says what happened to the things on screen. **The chrome never marks a loss either: no shake, no flash, no red on a number that went down** (section 9).
3. To adults, say what is practised and what is recorded, with its number and where it stays. Never a result the game cannot give.

Naming: a game is called by the thing in its picture; one name everywhere. In French, *tape* with an object is the keyboard ("tape le résultat") and *tape sur* is a thing on the screen ("tape sur la lettre"). The names and every string are in `strings.js`.

Words a game draws on its playfield follow the same rules: they say what happened to the thing or the number that changed and never judge ("AUTRE NOMBRE −25", "−1 VIE"), a thing keeps the name its card gives it, and no sign that the fonts lack is drawn. Thirteen games look them up by their English in `i18n-legacy.js`; four have their own table in `game.js`. The smoke tests read every string of every `game.js` and fail on a drawn word without French and Spanish.

## 8. Languages

- French is the default and the source. *Tu* to players. The adults' section uses no address. Spanish *tú*; English "you".
- Each language is written, not translated.
- French: « » with no-break spaces; no-break space before a colon; narrow no-break space before ; ! ?; no-break space (U+00A0) in numbers; ’ for the apostrophe. Spanish: ¿ ¡, « ». English: “ ”.
- The switch: three text codes, the current one filled; in the header on the hub, in the chrome row in a game.
- Every button, navigation item and label is designed for its longest language and fits one line at 360 px (game names: two lines).

## 9. Motion

Micro-interactions on a few components and nothing else. `test/craft/motion.js` (C4) measures this table.

| What | When | How | Property |
|---|---|---|---|
| Button, tile, chooser segment | While it is pressed | The face goes down 6 px onto its slab in 120 ms, ease-out; it comes back in 120 ms on release | `transform` |
| A card | Whenever it shows | **Nothing. The card is in place and whole from its first frame.** It does not scale, slide or fade, on a first visit or on any later one. | none |
| The dim behind a card | When a card comes after an event in play (end of a run, pause, settings) | Fades in over 200 ms. Not on the title card at page load, which is simply there. | `opacity` |
| A HUD number | When its value changes, up or down alike | One pop: scale 1 to 1.15 and back, 340 ms | `transform` |
| One confetti burst | Once, when a stored best above 0 is beaten | Starts when the dim's 200 ms have ended, lasts 1.3 s. Drawn above the dim and under the card: no piece ever passes over the card or its button. | `transform`, `opacity` |

- **Why a card does not arrive (the method's rule: motion must never hide, move or disable the primary action while it plays, and never make a returning visitor sit through it again).** An earlier 300 ms scale-in grew the card around its gold button on every visit to every game: it moved the primary action while it played and replayed for returning players. It is removed, not shortened.
- **One moving thing at a time, and how new best obeys it.** The "Nouveau record" tag is part of the card and does not move. The dim fades first; the confetti starts when the dim has finished. During play the only chrome that moves is the number whose value just changed; an event that changes two numbers pops both, once, together.
- **Only `transform` and `opacity` are ever animated.** The slab under a pressable piece is fixed and the face slides over it, so pressing animates no shadow. `box-shadow` appears in no transition and no keyframe.
- **Losing looks like winning in the chrome.** A number that goes down pops exactly as one that goes up. An earlier 380 ms shudder was removed: it marked the player (voice rule 2). The canvas shake some games draw is the game's own art and is out of this system's reach.
- **The primary button is never delayed.** It is in the HTML, in the first viewport, and nothing moves between page load and the button. `test/craft/perf.js` (C5) measures it on the built hub with a slowed phone profile.
- Removed: the 3.4 s shine on the primary button, the star field, the entrance of the hero and of every hub card, hover lift, the staggered rise of how-to tiles and chips, the view transition between hub and game, the card's scale-in, the shudder.
- Reduced motion: the press changes state at once with no transition; no dim fade; no pop; no confetti.
- Mobile ceiling: nothing on the hub longer than 120 ms; no animation loop in script on the hub; no `infinite` anywhere in the chrome.

## 10. Where the signature stops

At the title card. The game's picture appears once there and once on the end card, as an emblem. Nothing of the hub's look is drawn over a playfield, and no chrome is shown during play. The four-letter shape appears in the mark, at the head of the Lettres shelf and in the adults' letters block, and nowhere else: not as a pattern, not on the Calcul shelf, not in a game. Game mechanics, canvas art, difficulty and URLs are out of scope.

## 11. What changed against the design before December 2026

| Before | Now |
|---|---|
| "One palette per game. Do not unify palettes across games." | Playfields and HUD grounds keep their palette. Cards and the hub use the six colours above; each game keeps one `--fond`. |
| Lilita One for titles, numbers, buttons; Fredoka 400 to 600 for sentences | Lilita One in capitals only; Andika 400 and 700 for sentences |
| Nothing below 11 px; sentences 12 px or more; HUD labels 11 px tracked 0.12 em (10 px on phones in `arcade-polish.css`) | Nothing below 14 px; sentences 16 px or more, normally 18; labels in sentence case, untracked |
| Shadows "`0 4px 0`"; radii "10 to 20px" | Three levels; a fixed 6 px slab under what is pressed; radii 24, 14, 8 |
| Primary button waiting: slow shine every 3.4 s | No loop |
| Card slapped down with tilt and overshoot, 460 ms; tiles and chips rise one after another | A card does not animate at all; no stagger |
| New best: confetti once per run | Only when a stored best above 0 is beaten; behind the card, after the dim |
| Touch targets 42 px or more | 48 px or more |
| Arcade link, sound toggle and language switcher appear while a card is showing (floating) | Same moments; inside the card's chrome row |
| Body text 4.5:1, large text 3:1 | 7:1 for anything a player reads; 4.5:1 floor |
| Two-tone titles (not written down, but on every card) | One colour |

## 12. Files

| File | What it holds |
|---|---|
| `arcade-system.css` | The whole system: tokens, type scale, levels, the hub, the card, the chrome row, the motion table. Linked by every page before the page's own `<style>`, which holds only that page's layout or that game's playfield pieces. |
| `icons.svg`, `icons/` | The icons of section 6; the tab icon, the home-screen icons and the link preview image. |
| `strings.js`, `<game>/strings.js` | Every word, keyed, in French, English and Spanish. `i18n.js` applies them (`data-k`, `data-k-html`, `data-k-attr`) and formats numbers, seconds and dates in the page's language. |
| `i18n-legacy.js` | The French and Spanish of the words thirteen games draw on their playfields, keyed on the English the game writes. Nothing else. |
| `game-shell.js` | The card of a game: which section shows, focus, Escape, the chrome row, the 500 ms in which a card raised in play takes no tap. |
| `arcade-juice.js` | The pop of a HUD number, the dim's fade, the "Nouveau record" tag and its one burst. |
| `games-registry.js` | The 17 games: address, English name, shelf, device, storage keys. |
| `test/craft/` | The checks (`test/craft/README.md`). `test/smoke.test.js` holds the rules that can be read from the files without a browser. |

## 13. For the next page or game

- Start from an existing page of the same kind and keep the system sheet first; a page's own `<style>` names nothing the system sheet already names.
- Write the French first, as a keyed string, then English and Spanish as sentences of their own.
- Measure before saying that something fits: the seven sizes, three languages, and the fallback fonts.
- A claim about what the page did before a change is measured on the commit before, not remembered.

### What the build taught (after-build review, December 2026)

- **What held.** One sheet for every page and one card for every game: a change of the card (its shadow, its focus ring) was made once and measured on 17 games. Words as keyed strings with the French written first. A page per game written by a small generator, its output committed as a plain file. A check for each rule, written with the rule; this document's numbers compared with the built pages by `test/craft/docs.js`.
- **Run every check on every page at the end, not only on the pages a task touched.** The review ran them all on the finished site and found three things no task had seen: the featured game's name was cut on the hub with text at 200% (a rename had made it longer after the hub was measured); the labels of the first game built were one shade off Papier (the check was tightened after that game); one check could not run on the one game that keeps no record.
- **Measure with the longest content, not with what happens to be on the page.** The 200% text check now puts the longest name of the site in the featured frame.
- **A decoration is whatever breaks a rule for looks.** The card's static shadow was the one hard edge on the site that could not be pressed. It was removed at the review; the card is 8 to 14 px taller for it.
- **A card that a game raises by itself needs a moment in which it takes no tap** (500 ms): a player who is tapping fast when a run ends would otherwise start the next one without having seen the score.
- **What no script here can say:** how the pages look in Safari, in Firefox, on a real phone or with the fallback faces of Windows and iPad; whether the French and the Spanish read well to a native reader; whether a child of six finds the gold button. These were not checked.
