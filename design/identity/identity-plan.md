# Math Arcade: site identity plan (working draft)

Status: **steps 1 and 2 done, stop 1 of 4.** Steps 3 to 10 not started.
Method: `site-identity-plan` skill, existing-site mode. Planning only: no site file was changed.
Audited: 2026-12-26, repo `main` at `088158f` (confirmed live by the architect), rendered with Playwright/Chromium and the real Google fonts.

How to read the evidence:

- `file:line` points into the repo at `088158f`.
- `review/…` is a screenshot the architect took (`/tmp/review/shots/`, `/tmp/review/sheet-*.jpg`).
- `lead/…` is a screenshot or data file I produced (`/tmp/lead/shots/`, `/tmp/lead/*.json`). These live in `/tmp` and may not survive the session. The scripts that rebuild them are `/tmp/lead/hub.js`, `games.js`, `extras.js`, `orphan.js`, `tablet.js`, `contrast.js`, `i18n-extract.js`; if they are gone too, each number below states the viewport and language it was measured at, so it can be re-measured.
- Sizes: desktop 1440x900, phone 390x844, small phone 360x800, tablet 768x1024 and 1024x768.

---

## 1. Mode, scope and brief

**Mode:** existing site (audit and rework).

**Scope:** gate plus application, with no sign-in.

- Gate: the hub, `index.html`.
- Handover (replaces sign-up / sign-in / first screen / first empty state): hub card, then the game's title card, then the first seconds of play, then the game-over card.
- Representative working screen, to prove the system under density: **Math Tower Defense in play** (4 HUD badges, bonus target, next-wave preview, turbo, 4 tower buttons with costs: 31 text nodes on a 390 px screen). `report.html` (metrics and tables) inherits the same component rules and is checked as a second dense page.
- Component rules the games inherit: type roles, colour roles for chrome (card, HUD badge, chip, button, settings panel), states (title, briefing, playing, paused, game over, new best, empty report).
- Out of scope: game mechanics, canvas art, difficulty, URLs, the stack. Problems seen there are listed in 2.7 and left to the owner.
- Where the hub signature stops: to be fixed in step 5. Working rule from the audit: nothing decorative may sit over a playfield (the site already follows this for its chrome, see keep K5).

### Brief

| Item | Statement | Status |
|---|---|---|
| Subject | Math Arcade: 17 free browser games that drill mental arithmetic, number rules, and letter discrimination and memory (b/d/p/q), made by one person (GitHub `kikenandez`, Studio84). | From repo (`README.md`, `games-registry.js`) |
| Audience 1 | Staff of French schools, associations, libraries, care homes: they open the link, on a work PC or a tablet, to decide in a minute whether to use it. They know nothing about the site. | **Assumption** (architect's inference from parallel outreach work) |
| Audience 2 | The players: children (the letter games were specified for ages 6 to 9, `docs/superpowers/specs/2026-05-30-dyslexia-screening-games-design.md:21`) and older adults, mostly in French. | **Assumption**, age band from the spec only |
| The one job | A visitor starts a suitable game from the hub within seconds. | **Assumption** (architect's). I add "suitable": on a phone the first four cards are PC-only games (2.2). |
| Constraints | Plain static HTML, CSS, JS, no build step. URLs stay. Mechanics and art stay. Licence CC BY-NC-SA 4.0. | **Assumed** |
| Languages | EN, FR, ES. English is the source today (`<html lang="en">`, strings keyed on English, default language `en` at `i18n.js:6`). The domain is French. | Fact; whether French becomes the default is an **open question** |
| Tone | **My proposal:** plain, playful, patient. In French: simple, joueur, patient. | **Proposal**, not supplied |
| Must never feel like | **My proposal:** a test (an exam or a medical screening). Both audiences are people who get tested a lot. | **Proposal** |
| Why now | The owner is looking for French organisations the games could help. | **Inference**, not confirmed. What the owner dislikes today is unknown. |

### Questions for the owner (only what is missing)

1. **Goal and first reader.** What should the rework achieve first: convince staff who evaluate the link, or make play easier for children and older adults? And what do you dislike today?
2. **Players and devices.** Which ages, and on what: school PCs, tablets, phones? 7 of 17 games are marked PC-only, and tablets are where the hub and at least one game currently break (2.2, 2.7).
3. **French.** Should French be the default language on play.studio84.fr (today a French visitor lands in English)? And do the games say *tu* or *vous*? Today 11 games say vous, 4 say tu, 2 mix them.
4. **The screening angle.** Is "dyslexia screening" part of the public pitch, or are the letter games "practice only"? The page says "not a diagnosis"; the storage keys, the report and the game-over cards speak the language of screening (2.5, R9).
5. **Names.** May game names change (URLs stay)? Five borrow famous arcade names (Missile Command, Math Frogger, Math\*bert, Math Asteroids, Mathris), and in French four games are renamed on their title card but not on the hub.

---

## 2. Audit

### 2.1 Current tokens

**Hub (`index.html:13-474`, inline CSS)**

| Token | Value | Where |
|---|---|---|
| Ground | `#050614`, gradient to `#0a0e26`, three radial glows (cyan, pink, gold), animated star field | `index.html:27, 41-67` |
| Ink / paper | `--ink #0a0e1e`, `--paper #fff4dc` | `:14-15` |
| Accents | `--accent #ff8a3d`, `--accent-2 #ffd24d`, `--cool #7ad1ff`, `--hot #ff6b9d`, `--good #5cd97a`, `--magenta #e36ce0` (declared, unused on the hub) | `:16-21` |
| Text greys | paper at 0.78, 0.70, 0.62, 0.55, 0.48, 0.45, 0.42, 0.40, 0.35 alpha: nine steps | `:111, 118, 192, 201, 224, 286, 321, 335, 395, 425` |
| Card | `rgba(20,24,46,.85)`, 3 px paper border, 18 px radius, `0 8px 0 rgba(0,0,0,.55)`, hover lift 3 px | `:133-154` |
| Art header | 180 px (140 px phone), one gradient per game, 17 in all | `:157-165, 297-313` |
| Typefaces | Lilita One 400 (display, buttons), Fredoka 400/500/600/700 (text), from fonts.googleapis.com, fallback `sans-serif` only | `:9-11, 28` |
| Type sizes | h1 `clamp(56px,9vw,96px)`; card h2 28; lead 18; CTA 16; credit 16; desc 14; meta 13; tagline 12; save buttons 12; metrics 11; chips 10 | `:97, 182, 109, 239, 199, 117, 191, 218, 287` |
| Letter-spacing | nine values from 0.01 em to 0.4 em | `:86, 100, 119, 184, 193, 219, 240` |
| Spacing | no unit: 4, 6, 7, 8, 10, 12, 14, 16, 18, 20, 22, 28, 32, 36, 56, 80 px; grid gap 22; `main` max 1280 | `:69-75, 126-130` |
| Radius | 999 (pills), 18 (card), 10 (CTA, strip), 8 (save buttons), 6 (chips) | |
| Shadows | hard offset only: 0 2/4/5/6/8/11 px, alpha 0.35 to 0.55 | |
| Motion | `hubRise` 520 ms hero, 460 ms per card with 120 to 360 ms stagger; hover lift on every card; star drift 90 s infinite; cross-document view transition; all off under reduced motion (verified, `lead/extras.json`) | `:454-473` |
| Focus | 3 px `#7ad1ff` outline, offset 4 px (verified, `lead/hub-1440-fr-focus.jpg`) | `:431-434, 464-467` |

**Shared game shell**

| Token | Value | Where |
|---|---|---|
| Title / game-over card | 3 px border in the game's paper colour, radius 24 px, shadow `0 14px 0` plus 2 px inner highlight, 540 to 620 px wide on desktop, 354 px on phone | measured, `lead/games-1440.json` |
| Card h1 | Lilita One, 40 to 60 px desktop, 26 to 40 px phone, first word in the accent colour | measured |
| Primary button `.big-btn` | Lilita One 24 to 27 px, about 228x59 px, gradient fill, shine sweep every 3.4 s | `arcade-polish.css:113-126` |
| How-to tiles | `.how .step`: demo, title 14 px (12.5 px phone), sentence 13 px | `arcade-polish.css:54-55, 66` |
| HUD badge | Lilita One number 18 to 22 px, Fredoka label 11 px desktop, **10 px phone**, 0.12 em tracked, 78% opacity | `arcade-polish.css:31-50, 65` |
| Floating chrome | Arcade link (Lilita 13 px, pill, bottom left), sound toggle 42x34, language pill with three 35x26 buttons (bottom right), each styled in its own JS string with the same navy `rgba(5,6,20,.78)` and paper border | `game-shell.js:91-99`, `audio.js:223`, `i18n.js:1303` |
| Motion | card slap 460 ms, tiles and chips rise 380 ms with 70 ms stagger, HUD bump 340 ms / shudder 380 ms, confetti 46 pieces 1.5 s, reduced-motion path | `arcade-polish.css:82-210`, `arcade-juice.js` |
| Focus | 3 px `#7ad1ff`, offset 3 px (2 px on the three floating controls) | `arcade-polish.css:186-193` |

**Where the games diverge**

- 13 of 17 title cards are a dark panel on a dark ground; 3 are cream (Balance Scale, Numberfall, Bid Challenge); Bee Buzz is dark brown on honey. (`review/sheet-title-desk-a.jpg`)
- "One palette per game" is thinner than it sounds. Across the dark games the chrome accents are the same four: gold `#ffd24d` (or within a few points of it), green `#5cd97a`, pink `#ff5c7c`, cyan `#5cd9ff`, on a cream paper. What changes per game is the hue of the ground. The identity of each game is in its canvas art, not in its `:root`. (`lead/games-1440.json`, `rootVars`)
- Math Snake: 4 px border, 20 px radius, `0 8px 0` shadow, card 390 px wide on a 390 px phone (touches both edges), 440 px game-over card. (`lead/games-390.json`, `review/sheet-title-phone.jpg`)
- Bid Challenge: its own component set (`.btn`, `.seat`, `.opt`; no `.big-btn`, no `.how`), 7 px shadow, type 15 to 38 px on cream. The shared polish and new-best layers do not reach it.
- `DESIGN.md` describes a different system from the one that ships: radii "10 to 20px" (`DESIGN.md:16`) against 24 to 26 px cards and a 2 to 26 px range; shadow "`0 4px 0`" (`:13`) against `0 14px 0` on every card; floor "nothing below 11px" (`:27`) against a 10 px phone rule in the same PR (`arcade-polish.css:65`); "never decoration on a loop" (`:37`) against the 3.4 s button shine and the hub's 90 s star drift.
- `report.html` is off-system: 2 px hairline border at 18% alpha, 12 px radius, `0 6px 0` shadow, 11 px uppercase labels (`report.html:82-137`).

### 2.2 Structure, section by section

**Hub**

1. **Hero** (`index.html:478-483`). Pill eyebrow "MATH ARCADE" (the site's actual name, at 14 px), h1 slogan "PLAY·SOLVE·SURVIVE" at 96 px, a lead sentence, a middle-dot meta line. No statement of who it is for, what age, what it trains, that it is free, or that nothing is collected. No control: no filter, no language choice in the page itself.
2. **Grid** (`:485-1572`). 17 identical cards in registry order. Each: SVG scene, tracked uppercase tagline, name, 1 to 4 sentences, chips (device, input, genre), a "PLAY ▶" pseudo-button, and a progress strip added by script. The registry has `category` (math, letters, arcade, strategy) and `compatibility` (pc, mobile) for every game (`games-registry.js`); the hub uses neither to order or group.
   - Desktop 1440: 4 columns, first card at y=390 to 406, first PLAY at y=769 (EN) and y=850 to 905 (FR, cut by the fold). Page 3,555 px.
   - Phone 390: one column, 8,478 px in French: ten screens. The hero takes the first 515 px. **Cards 1 to 4 are all "PC uniquement"; the first phone-compatible game (Math Frogger) starts at y=2200**, 2.6 screens down. (`lead/cardtop.js` output; `lead/hub-390-fr-seg0.jpg`)
   - Tablet 1024x768: 3 columns, first row's PLAY at y=782 to 803, below the fold. (`lead/tablet.js`, `lead/sheet-tablet.jpg`)
3. **Footer** (`:1574-1588`). Order: credit line linking to Patreon; Studio84 link; pink Patreon button; Export / Import / Report; then the fine print with "no tracking" and the licence at 35% alpha.
4. **Fixed chrome.** Sound toggle and language pill, bottom right, on every scroll position.

**Title card** (all but Bid Challenge share the pattern; Math Snake has no tiles, Paratroopers has two). Dimmed playfield with a ghosted HUD behind; card with two-tone title, lowercase strapline, three how-to tiles (mini demo, numbered verb, one sentence), a rules paragraph, a keys line, one primary button; letter games add "Jeu d'entraînement — pas un diagnostic". French word count before the start button: 23 (Bee Buzz) to 83 (Paratroopers), median about 50; Bid Challenge 109.

**First seconds of play.** HUD badges in the top corners, a rule banner top centre, the canvas, touch controls on phones. No floating chrome (verified in the 16 games other than Bid Challenge, `chromeVisible: []` in `lead/games-390.json`; also absent in a Bid Challenge round, `lead/bidchallenge-1440-fr-play2.jpg`). On desktop the playfield is often a small island in a 1440 px ground (`review/sheet-play-desk.jpg`).

**Game-over card.** Two-tone title, a one-line reason, 3 to 4 stat chips, a Best chip, a replay button. Letter games add a metrics block and the practice note.

**Report** (`report.html`). Title, one sentence, back button, a notice, three cards (only the three letter games; nothing for the 13 maths games), a footer line.

### 2.3 Tells from the skill's step 6 list that the site shows

| Tell | Shows? | Where |
|---|---|---|
| Cream ground, serif display, terracotta accent | No | Three cream cards exist, but no serif. |
| Near-black ground with one acid accent | Partly | Hub ground `#050614` with star field and glow washes (`index.html:27, 41-59`); several accents rather than one. |
| Hairline-rule newspaper layout | No | |
| Identical rounded cards, one radius, one shadow, gradient washes | **Yes** | 17 identical hub cards, one radius, one shadow, a gradient wash behind every art header and three more behind the page (`:133-146, 297-313, 43-46`). The shadow is hard, not soft grey; the sameness is the tell. |
| All-caps tracked eyebrow above every heading | **Yes, 18 times on the hub** | `.eyebrow` at 0.4 em (`:82-94, 479`); `.tagline` above every card name (`:188-196`, 17 cards). Also every HUD label, stat label and report label. |
| One word of the headline in accent colour | **Yes, everywhere** | Hub h1: one colour per word (`:104-105, 480`). All 17 title cards and every game-over card: `<span class="acc">MATH</span> SNAKE`, `<span class="acc">GAME</span> OVER` (`lead/games-390.json`, field `h1`). |
| 01 / 02 / 03 markers on content that is not a sequence | Shows, **defended** | "1 · LISEZ, 2 · SAUTEZ, 3 · BONDISSEZ" on 11 title cards. These are real steps in order. The number is baked into the translation key ("1 · ROUTE", `i18n.js:16`). |
| Big number plus small label plus gradient as the hero | No | HUD badges are number plus label, but they are instruments. |
| Fade-and-slide-up on every section, hover lift on every card | **Yes** | `hubRise` on the hero and all 17 cards (`:455-463`), hover lift on every card (`:147-150`), `arcade-rise` on every tile and chip (`arcade-polish.css:87-104`). |
| Middle-dot meta strings, arrows appended to links, mono face | **Two of three** | Dots: h1, meta line (`:482`), footer (`:1587`), `<title>` "Math Arcade · Hub", straplines ("rampez · mangez selon la règle · grandissez"), keys lines, HUD ("RÉPONSE · DÉSAMORCER / VAISSEAU-MÈRE"). Arrows: "PLAY ▶" 17 times, "More learning resources at Studio84 →" (`:1576`), "◀ ARCADE". No mono face. |
| Copy that could sit on any competitor's site | **Yes** | "A handcrafted collection of browser-native math and letter arcade games… playable in your browser with no installs" (`:481`). "No installs" is said three times on one page (`:481, 482, 1587`); "handcrafted" twice. It talks to developers (browser-native, HTML5 canvas, static files) and never to a teacher, a carer, a child or a grandparent. |

Blunt test (same category, different client): give this hub to "17 free typing games by another solo maker" and nothing but the card art changes. The art is the only part that is this site's own.

### 2.4 Defects that bear on identity

**Legibility**

- Small type on every card. Share of text nodes under 14 px on the French title card at 1440x900: Mathris 27 of 35, Balance Scale 25 of 39, Math Tower Defense 34 of 44 (one at 7 px, a demo label), Math Asteroids 24 of 32. The card is a 540 to 620 px island on a 1440 px screen with 13 px sentences. (`lead/games-1440.json`; `review/mathris-desk-fr-title.jpg`)
- Phone HUD labels are 10 px in all 16 games that have a HUD (`arcade-polish.css:65`; measured in play at 390 px, `lead/games-390.json`), under the floor `DESIGN.md:27` sets.
- Hub chips 10 px; progress metrics 11 px (`index.html:218, 287`).
- Contrast below the 4.5:1 that `DESIGN.md:31` requires (computed on the flat ground colour, so approximate): hero meta line 3.8:1 at 11 to 13 px (`:115-122`); footer text 3.5:1 (`:321`); fine print with "no tracking" and the licence 3.0:1 (`:424-428`). On cream cards the accent half of the title fails even the 3:1 large-text rule: Balance Scale "BALANCE" 2.2:1 (`balancescale-html5/index.html:191`), Numberfall "NUMBER" 2.6:1 (`numberfall-html5/index.html:182`). Bid Challenge's soft ink is about 4.1:1 at 11.5 to 14 px (`bidchallenge-html5/index.html:13, 42, 59, 69-70`). Other title-card body text sampled at 4.5:1 or better (`lead/contrast.js`).

**Hub layout**

- "PLAY ▶" breaks onto two lines (button 55 px tall instead of 36) on every card in French and Spanish at 1440 and 390, and on 16 or 17 of 17 in English, because chips and button share a row. (`lead/hub.json`, field `cta`; `review/hub-desk-en.jpg`)
- On a phone the fixed sound and language controls (128x78 px, bottom right) sit exactly where each card's PLAY button passes. (`review/hub-phone-fr.jpg`, `lead/hub-390-en-seeded.jpg`)
- **The progress strip (Best, Last played, New) never renders in French or Spanish: 0 of 17 cards, against 17 of 17 in English.** Cause: `i18n.js:1289-1297` rewrites each card's `href` to add `?lang=fr`; `hub-progress.js:65` looks the card up by its exact original `href` and returns early, so the click handler that records "last played" is not attached either (`hub-progress.js:66, 100-104`). (`lead/hub.json`, field `strips`; compare `review/hub-desk-en.jpg` with `review/hub-desk-fr-full.jpg`)
- For a first-time visitor in English the strip prints "NEW · Best 0 · Last Not played" on all 17 cards. (`review/hub-desk-en.jpg`)
- Touch targets under the 42 px that `DESIGN.md:92` asks for: language buttons 35x26, sound 42x34, Arcade link 32 px tall, footer buttons 34 to 35 px, licence link 15 px.
- No `<meta name="description">`, no Open Graph tags, no favicon, no icons in `manifest.webmanifest`: a link pasted into an email or a school platform shows no preview. (`index.html:3-11`)

**Fonts**

- Every page loads both families from fonts.googleapis.com (`index.html:9-11`, each game's lines 7 to 9) while the footer promises "no tracking" (`:1587`). For French public bodies that is the kind of detail that gets checked.
- The offline mode does not cache them (`service-worker.js:3-55` lists same-origin files only) and the fallback is bare `sans-serif`. With the font hosts blocked the hub renders in Arial or Helvetica and the display identity is gone, though the layout holds. (`lead/hub-1440-fr-nofonts.jpg`)

**Game shell on phones**

- Primary button wider than its card: Whack-a-Mole title, "COMMENCER À TAPER" (right edge 378 px, card ends 372) and "EMPEZAR A GOLPEAR"; Tower Defense game over, "DÉFENDRE À NOUVEAU" (right edge 402 on a 390 px screen) and "DEFENDER DE NUEVO"; Paratroopers game over, "DÉFENDRE À NOUVEAU" (394). (`lead/sheet-over-390-fr.jpg`, `review/sheet-title-phone.jpg`)
- Step labels wider than their tile: FR "3 · DÉSAMORCEZ" (Mathris), "2 · INTERCEPTEZ" (Missile Command) at 390; plus "2 · ÉQUILIBREZ", "3 · BONDISSEZ" at 360. ES "1 · INTERCAMBIA" at 390; plus "3 · SOBREVIVE", "2 · EQUILIBRA", "3 · DESACTIVA", "2 · INTERCEPTA" at 360. (`lead/orphan.js` output)
- Bid Challenge menu on a phone: the card scrolls (928 px of content in 806), and the fixed Arcade link, sound toggle and language pill cover its last 54 px, where the JOUER button comes to rest. (`lead/sheet-title-390-es.jpg`, `review/bidchallenge-phone-fr-title.jpg`)
- `report.html` with data, French, 390 px: page is 420 px wide (sideways scroll), the language pill covers table cells, dates print in the browser's locale ("Dec 26" inside a French page; `report.js:84`, same in `hub-progress.js:35`). (`lead/report-390-fr-seeded.jpg`)

### 2.5 Language findings

**Mechanism.** Strings are keyed on the exact English text, or on an element's whole `innerHTML` (`i18n.js:1264-1287`). Any edit to the English, or any markup inside a string, silently drops the French and Spanish. Most findings below follow from that.

**French: untranslated or mixed**

- Hub lead paragraph is English in FR and ES: the English was edited to "math and letter arcade games…" (`index.html:481`), the dictionary still holds the old sentence (`i18n.js:57, 532`). (`review/hub-desk-fr.jpg`)
- Hub: the whole Paratroopers description (`index.html:1378`); chips "arrows", "tap", "letters", "memory"; "hot-seat" inside the French Bid Challenge text.
- Hub h1 "JOUER·RÉSOUS·SURVIS": infinitive, then two *tu* imperatives. "PLAY" shares one key with the button label (`i18n.js:63, 68, 69`).
- Names: French title cards say "L'ABEILLE DIT", "TAPE-LETTRE", "RAPPELLE-CAISSES", "PARACHUTISTES"; the hub and the report say "Bee Buzz Says", "Letter Whack", "Recall Crates" (the hub does say "Parachutistes"). The other 13 names stay English everywhere. Page `<title>`s stay English.
- Title cards: Paratroopers "SHOOT", "SAVE", "these parachute troopers — zap them", "let these land & reach the truck" (title, briefing and HUD); "TOP / MID / BOT" (Tower Defense); key names "Space", "Tab".
- In play: "0/10 EATEN" on the Frogger canvas (`mathfrogger-html5/game.js:1155`); "FIRE" (Asteroids touch button); "Clue 1" (Balance Scale canvas); "NOUVEAU PUZZLE".
- **Game-over cards: the title is English in 11 of the 15 I captured**, in French and in Spanish: "GAME OVER" (Math\*bert, Invaders, Match-3, Mathris, Snake, Whack-a-Mole, Numberfall), "SHIP LOST", "CROAK!", "BASE FALLEN", "CITIES LOST". The dictionary has "GAME OVER" → "PARTIE TERMINÉE" (`i18n.js:266`) but the two-tone markup splits the words so the key never matches. Reason lines stay English too ("the formation breached the defense line", "the conveyor won this round", "the meteor swarm got through", "the boxes won this round", "all hands down", "the pyramid wins this round", "game over"), and Snake's button "SLITHER AGAIN". Only the four letter games are fully translated. (`lead/sheet-over-390-fr.jpg`, `lead/sheet-over-390-es.jpg`)
- Letter Whack and Recall Crates game-over cards carry an English paragraph in FR and ES: "Wrong taps that were a mirror letter — b↔d, p↔q. RT is the median time to spot the target…" and "…the was↔saw sequencing signature…" (an English-only example).
- Address: vous in 11 games and on the hub cards; tu in Bee Buzz, Paratroopers, Recall Crates, Tower Defense; both on one card in Letter Whack ("tapez seulement… laissez" above "TAPE-LA", "ÉVITE") and Frogger ("MANGE PAIRS" beside "LISEZ"). (`lead/games-390.json`)

**French: typographic conventions** (538 French strings, `lead/i18n-extract.js`)

- No non-breaking or narrow space anywhere. 96 spaces before `! ? : ;` are ordinary spaces, so punctuation can drop to the next line; it does on the hub at 360 px ("…fusionnent" / ":").
- Apostrophes mixed: 56 typographic, 25 straight.
- No guillemets; letters are quoted with straight double quotes (`"p"`, 6 strings).
- Decimal point, not comma: "VITESSE 1.00×", "1.0×". (`lead/mathris-1440-fr-play.jpg`, `lead/sheet-misc-390.jpg`)
- "Une arcade artisanale" for "a handcrafted arcade" is a calque (`i18n.js:70`).

**Spanish**

- Same untranslated set as French (lead, Paratroopers description and captions, chips, game-over titles and reasons, the two screening paragraphs, "0/10 EATEN").
- Inverted marks are right: 54 `¡` for 54 `!`.
- Address is tú on every title card I sampled. Consistent.
- Hub h1 "JUGAR·RESOLVER·SOBREVIVIR" is 1,341 px wide in a 1,216 px column: at 1440 it runs off the right edge of the window (last letter ends at x=1453). At 1024 it is cut by 295 px, at 768 by 229 px. (`review/hub-desk-es.jpg`, `lead/tablet.js`)

**Length at phone and tablet width**

- French h1 on tablets: 9 px past its column at 1024, 22 px at 768 (10 px from the glass). English fits.
- Longest primary labels: "COMMENCER À TAPER", "DÉFENDRE À NOUVEAU", "EMPEZAR A GOLPEAR", "DEFENDER DE NUEVO", "JUGAR OTRA VEZ / JUGAR DE NUEVO" (300 px, fits). The first four overflow at 390 as listed in 2.4.
- Hub: "Plus de ressources pédagogiques sur Studio84 →" wraps to two lines at 390 and 360; tagline "DÉFENDEZ LA PLANÈTE NUMERO" wraps at 1440; "Math Whack-a-Mole" and "Math Tower Defense" wrap in the 4-column grid.

**Switching.** Text codes EN / FR / ES, current one filled gold, not flags: correct form. Fixed bottom right, 35x26 px buttons. The default is English unless `?lang=` or a stored choice says otherwise (`i18n.js:6`); the browser's language is not read.

### 2.6 Three-column verdict

**Keep**

| # | Item | Evidence |
|---|---|---|
| K1 | The code-drawn art: each hub card's SVG scene and each game's canvas world (cargo truck, honeycomb, pyramid, circus barrels). The only thing on the site that could not belong to another client. | `review/hub-desk-fr-full.jpg`, `review/sheet-play-desk.jpg`, `index.html:489-525` |
| K2 | The sticker construction: thick outline, hard offset shadow, press into the shadow. 15 of 17 title cards share a 3 px outline, a 24 to 26 px radius and a 14 px offset shadow (Math Snake and Bid Challenge differ). Recognisable. (Decisions 1 and 7.) | `lead/games-1440.json` `cardStyle`; `DESIGN.md:8-15` |
| K3 | The whole hub card is one link with art, name, one description and an honest device chip ("PC uniquement", "compatible mobile"). | `index.html:487, 227-236` |
| K4 | The title-card pattern: three how-to tiles with a live mini demo, then one primary button. A real sequence that teaches before play. | `review/mathris-desk-fr-title.jpg` |
| K5 | Chrome only while a card is up, never over the playfield (decision 3). Verified in the 16 games other than Bid Challenge, and seen in a Bid Challenge round. | `game-shell.js:45-57`; `lead/games-390.json` |
| K6 | Reduced-motion path and visible focus rings (decision 1). Both verified. | `lead/extras.json`, `lead/hub-1440-fr-focus.jpg` |
| K7 | Language switch as text codes with a filled current state. Keep the form; its position is under change. | `i18n.js:1300-1321` |
| K8 | The trust lines: "Jeu d'entraînement — pas un diagnostic", "Les données restent dans ce navigateur", "no tracking", local saves with export and import, no account (decision 5). These are the strongest arguments for an institution. | `report.html:167, 173`; `index.html:1581-1587` |
| K9 | Bid Challenge's light paper look (decision 2). It is the most legible screen on the site: 15 to 38 px type, dark ink on cream. | `lead/bidchallenge-1440-fr-play2.jpg` |

**Change**

| # | Item | Evidence |
|---|---|---|
| C1 | The hero's hierarchy: the name is a 14 px pill, a slogan is the headline, and nothing says who it is for, what it trains, that it is free and collects nothing. | `index.html:479-482` |
| C2 | Hub copy: written for developers, generic, and partly untranslated. | 2.3 last row, 2.5 |
| C3 | Default language and where the switch sits: a French visitor on a .fr domain lands in English, and the pill covers the PLAY buttons on a phone. | `i18n.js:6`; `review/hub-phone-fr.jpg` |
| C4 | French voice: one form of address, one name per game on hub, title card and report, French typographic conventions. | 2.5 |
| C5 | How strings are keyed (exact English or innerHTML). It must change before any copy deck can ship, or every edit breaks two languages again. For the build handoff. | `i18n.js:1264-1287, 57` |
| C6 | Hub order and grouping: use the `category` and `compatibility` the registry already has, so a phone does not open on four PC-only games and a teacher can find "letters". | `games-registry.js`; 2.2 |
| C7 | The card's action row: PLAY breaks onto two lines on nearly every card. | 2.4 |
| C8 | Low-contrast greys: nine alpha steps, three of them under 4.5:1, the weakest on the privacy line. | 2.4 |
| C9 | `report.html`: bring it into the system, fix width, dates and names, and decide what it is called (see R9). | 2.4, `lead/report-390-fr-seeded.jpg` |
| C10 | Buttons and step labels sized for the longest language, not for English. | 2.4, 2.5 |
| C11 | Link preview and icon: description, Open Graph, favicon, manifest icons. | `index.html:3-11`, `manifest.webmanifest` |
| C12 | Font delivery and fallback stack. Self-hosting is an install and needs the owner's yes; until then name a real fallback stack. (The families themselves are in the revisit list, R2.) | `index.html:9-11, 28`; `service-worker.js` |
| C13 | `DESIGN.md` should describe what ships, or what ships should follow it: radius, shadow and type floor currently disagree. | 2.1 |

**Kill**

| # | Item | Evidence |
|---|---|---|
| X1 | The slogan "PLAY·SOLVE·SURVIVE" as the h1, with one colour per word. It says nothing about the subject; "survive" is the wrong word for a six-year-old or a care-home resident; it mixes verb forms in French and runs off the screen in Spanish. It is older than the seven listed decisions (already in `mathArcade-v1.0.0/index.html:318`). | `index.html:480`; `review/hub-desk-es.jpg` |
| X2 | The middle-dot meta line under the hero and the dot chain in the footer fine print. Developer facts at 3.0 to 3.8:1 contrast. The one fact worth keeping ("no tracking") moves somewhere it can be read. | `index.html:482, 1587` |
| X3 | The animated star field and the three glow washes behind the hub. A 90 s infinite loop of pure decoration, against the site's own rule. Older than the seven decisions (in v1.0.0). | `index.html:34-67`; `DESIGN.md:37` |
| X4 | Genre and input chips ("arcade", "puzzle", "action", "reflex", "type", "click"…): 10 px, 2 to 4 per card, partly untranslated, and the cause of the two-line PLAY button. Keep the device chip and the player count. | `index.html:215-226, 532`; 2.4 |
| X5 | "NEW · Best 0 · Last Not played" printed on all 17 cards before anyone has played. Show progress once there is some. (The dashboard itself stays, K8; its bug is R8.) | `review/hub-desk-en.jpg`; `hub-progress.js:53, 87, 94` |

### 2.7 Your recent choices I would revisit

Each is the owner's decision and stays as it is unless the owner says otherwise.

| # | Decision | What I would revisit | Reason | Cost of leaving it |
|---|---|---|---|---|
| R1 | 1 (Dec 4, `DESIGN.md`) | The 11 px type floor, and the 10 px phone HUD rule that sits under it. | The floor was set for "a player"; the players now in view are 6 to 9 years old or over 70. On a desktop title card two thirds to three quarters of the text is under 14 px (2.4). | The people the outreach targets cannot comfortably read the rules, and the staff judging the link see small type first. |
| R2 | 1 | Lilita One plus Fredoka. | It reads as a default: it is the pairing anyone reaches for on a "children's game" brief, so it would survive being moved to another client. It is not wrong, and Lilita One does give the titles their weight. Also unverified for this subject: whether its digits and its b, d, p, q stay distinct at HUD sizes, which matters more here than on most sites. I am not proposing a replacement yet. | The site keeps looking like the category rather than like itself. The check on digits and mirror letters is owed in step 4 either way. |
| R3 | 1 | "One palette per game. Do not unify palettes across games." | In practice 13 of 17 games already share the same four chrome accents on a dark panel; only the ground hue differs (2.1). Meanwhile no colour belongs to Math Arcade itself, so nothing but the font carries from a flyer to the hub to a game. I would keep each game's playfield colours and question only the rule for chrome. | No recognisable brand colour for outreach material; 17 `:root` blocks drifting apart; the handover from hub to game keeps changing clothes. |
| R4 | 1 | Three motion rules: the primary-button shine every 3.4 s; the fade-and-rise on every hub card with hover lift on every card; confetti for "new best" on a first-ever run. | The shine is decoration on a loop, which `DESIGN.md:37` forbids. The hub entrance is a step 6 tell. And the celebration fires for nothing: on a phone, Math Invaders ends 3.1 s after Start with no input, score 150, "NOUVEAU RECORD !" and confetti (`lead/mathinvaders-390-fr-natural-over.jpg`; `arcade-juice.js:94-98`). | The one celebration stops meaning anything, and a waiting screen keeps pulling the eye, for an audience that includes children with attention and reading difficulties. |
| R5 | 7 (May 31 redesign) | The two-tone title: first word in the accent colour on every title and game-over card. I cannot date it more finely than the first commit of this repository (May 31), so I treat it as part of this decision. | It is a step 6 tell. It also breaks translation: the split markup is why 11 of 15 game-over titles stay English in French and Spanish (2.5). And on cream cards the accent half fails contrast (2.2:1 and 2.6:1). | English "GAME OVER" on French cards until every title is special-cased; two titles that fail contrast. |
| R6 | 7 | The tracked uppercase tagline above every hub card name ("ÉDITION CARGAISON", "DÉDUCTION ALGÉBRIQUE"). The taglines are older (v1.0.0); translating them was part of this decision, so I list it here rather than under kill. | 17 eyebrows is a step 6 tell; most add nothing the description does not say; one wraps in French. | A second label on every card for the reader to skip, and 17 more strings to keep in three languages. |
| R7 | 3 (Sept 28) | Not the rule (keep, K5), but the size and position of the three floating controls. | Language buttons 35x26 px and sound 42x34 px are under the 42 px target in `DESIGN.md:92`; on a phone they cover the bottom of a tall card, including Bid Challenge's start button (2.4). Each is styled in a separate JS string, so they cannot follow a game's palette or a new system without code changes. | Mis-taps for small and for older fingers; a primary button partly under a language switch. |
| R8 | 5 (June 6) | The hub progress dashboard as shipped. | It has never rendered in French or Spanish (0 of 17 cards) and does not record "last played" there (2.4). | The French audience has no progress display at all, on the feature built for returning players. A two-line fix; listed here because it changes what the hub looks like in French. |
| R9 | 5 | The word and the frame "screening": commit "Add local screening report", storage keys `dyslexiaScreening.*` (`games-registry.js:126, 136, 146`), a report that covers only the three letter games, and clinical text on a child's game-over card ("RT", "the was↔saw sequencing signature", in English in every language). | The on-page line says "not a diagnosis"; the vocabulary around it says screening. For French schools and speech therapists that gap invites questions about claims and data. This is the owner's call (question 4), and it decides the tone of the whole site. | A mixed message exactly where institutions look hardest, and untranslated clinical English in front of French children. |
| R10 | 6 (June 16 to 18) | The footer's order: Patreon twice (credit link and the pink button, the most saturated thing in the footer) above the save tools, and the privacy line last at 3.0:1. | For staff the order of trust is upside down: the ask comes first, the guarantee is nearly invisible. The Studio84 link wraps to two lines on a phone in French. | The first thing an evaluator reads at the bottom is a donation request. |
| R11 | 2 (Oct 11) | Bid Challenge's status as the exception. Keep its look (K9). | It uses its own components, so the shared motion, focus sizes and new-best layer skip it, and its paper look is treated as a one-off although it is the more legible of the site's two card styles. | Two visual languages for cards, with the clearer one confined to a single game. |

Decision 4 (per-game tuning) is mechanics. Nothing to revisit on look; see the notes below.

### 2.8 Noted for the owner, not for this plan

Product and content problems seen during the audit. I am not redesigning them.

- Math Invaders on a 390 px phone ends by itself 3.1 s after Start; the hub lets phone visitors into all 7 PC-only games. (`lead/extras.json`)
- Math Snake ends 2.2 s after Start if nothing is pressed, at both sizes.
- Math Frogger on a 1024x768 touch tablet: the up-arrow button sits on top of the rule banner, and the playfield is about 280 px wide. (`lead/sheet-tablet.jpg`)
- Phone HUDs run off screen or under the gear button in Missile Command and Recall Crates, both labelled phone-compatible. In three PC-only games a phone shows: Numberfall's score badge hidden behind the answer display, Balance Scale's pans overflowing their frame, and Bid Challenge's board as a desktop layout scaled down to unreadable text. (`lead/sheet-misc-390.jpg`, `review/sheet-play-phone.jpg`)
- Balance Scale: the hub says "8 levels" (`index.html:729`), the game has 15 (`games-registry.js:35`).
- Mathris's answer box is labelled "ANSWER · DEFUSE / MOTHERSHIP" (`mathris-html5/index.html:220`): a leftover from Math Invaders.
- `mathArcade-v1.0.0/` (an older 8-game hub) is in the repo and therefore served.
- Five names lean on famous arcade trademarks (question 5).

### 2.9 Not verified

- **The live site itself.** The sandbox cannot reach play.studio84.fr. Everything was rendered from `main` at `088158f`, from `file://` and from a local read-only server; the architect confirmed the live hub matches.
- **Real devices.** All sizes are Chromium emulation. No iOS Safari, no real tablet, no older school PC. Cross-document view transitions and touch behaviour may differ.
- **Game-over cards are forced, not earned.** For 14 games I called the game's own game-over function a couple of seconds after Start, on a served copy only, so scores are near zero and the reason shown is one of several. Paratroopers' card was unhidden by hand, so its numbers are placeholders. Bid Challenge's end screen was not captured (my hook ran before a game existed). Balance Scale has no game-over card; its puzzle-solved state was not reached.
- **Later play.** I looked at the first two to four seconds of each game. Later levels, pause screens, level-up banners and whether a phone player has any way back to the hub mid-game were not checked.
- **Contrast** figures are computed against flat colours; text over gradients, glows or the canvas was not measured. Button text on gradient fills was not measured.
- **Dates and numbers in a French or Spanish browser.** My browser locale was en-US. The code shows dates follow the browser, not the chosen language (`report.js:84`, `hub-progress.js:35`); I did not render a fr-FR browser.
- **Screen readers.** Not tested. I only checked focus rings and that the card art is `aria-hidden`.
- **Which of the seven decisions the owner made deliberately.** All seven are treated as decisions. The project notes say the Dec 4 layer was merged without detailed review; I could not read those notes myself.
- **When the two-tone titles were introduced.** The repository's history begins on 2026-05-31 with them already present.
- **Audio** was not assessed.

---

## 3 to 10

Not started. Next session: step 3 (references, one per axis), after the owner answers the five questions or the architect confirms the assumptions.
