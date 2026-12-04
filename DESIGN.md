# Math Arcade design system

How the arcade looks and moves, and why. Read this before changing a game's
appearance or adding a new one, so the 17 games keep feeling like one arcade.

## The look: a sticker sheet

Every game is a page of vinyl stickers on a painted backdrop.

- **Thick ink outlines.** Panels, buttons and chips carry a 2.5 to 4px border
  in the game's ink or paper colour.
- **Chunky drop shadows.** `box-shadow: 0 4px 0` (no blur) in a dark tone, so
  things look stacked, not floating. Pressing a button moves it down into its
  shadow.
- **Rounded, friendly shapes.** 10 to 20px radii; pills for small controls.
- **One palette per game.** Each game declares its own colours in `:root`
  (snake is green, Numberfall is sunset cream, Missile Command is neon dusk).
  The palette is the game's identity. Do not unify palettes across games.

## Type

| Role | Face | Notes |
|---|---|---|
| Titles, numbers, buttons | Lilita One | Uppercase for buttons and step titles |
| Sentences, labels, hints | Fredoka 400 to 600 | Sentence case |

Size floor, enforced for every game by `arcade-polish.css`:

- Nothing a player must read is below **11px**; sentences are **12px or more**.
- HUD labels are 11px, letter-spacing 0.12em, and inherit the colour of the
  badge they sit on at 78% opacity. Do not use a separate faint grey.
- Body text meets **4.5:1** contrast; large display text meets 3:1. A palette
  token that is bright on a dark card (gold, mint) needs a darker variant when
  it is used as text on a light card.

## Motion

Motion explains what just happened. It is never decoration on a loop.

| Moment | Motion | Timing |
|---|---|---|
| Title or game-over card appears | Card is "slapped down": scale 0.9 to 1, slight tilt, small overshoot | 460ms |
| How-to-play tiles, result chips | Rise in one after another | 380ms, 70ms apart, capped |
| Primary button waiting | Slow shine sweep, only while its card is showing | every 3.4s |
| Button press | Sinks into its shadow | 120ms |
| Score goes up | The number pops | 340ms |
| A HUD number goes down | The number shudders | 380ms |
| New best score | "NEW BEST!" tag on the Best chip and one confetti burst | once per run |
| Hit, miss, explosion (canvas) | Screen shake, particles, floating score text | decays in about 0.3s |

Rules:

- Ease out with `cubic-bezier(0.16, 1, 0.3, 1)`. The small overshoot curve
  (`--arcade-ease-pop`) is reserved for stickers landing and numbers popping.
- Feedback under 400ms. Anything longer feels like lag in an arcade game.
- **A hit needs a body behind it.** An effect alone looks pasted on. Give the
  thing that was hit a reaction: shake, a flash, a brief freeze, a recoil.
- Celebrate in proportion. Confetti is for a new best only, not for every
  correct answer.
- Clocks and other values that tick on their own do not animate.

### Reduced motion

When the player's system asks for reduced motion:

- cards and tiles fade in without moving, and the shine and confetti are off;
- canvas screen shake drops to a quarter strength. Multiply shake by
  `window.MathArcadeMotion.shake` (see any game's shake code);
- colour and state changes that carry meaning stay.

## Shared files

| File | What it does |
|---|---|
| `arcade-polish.css` | Type floor, card and button motion, focus rings, reduced-motion rules. Linked last in each game's `<head>` so it wins over the page's inline styles. |
| `arcade-juice.js` | `MathArcadeMotion`, HUD number feedback, new-best celebration. Loaded after `game-shell.js`, before `game.js`. |
| `game-shell.js` | Canvas sizing and the Arcade link. |

The shared layer targets class names the games already use. A new game gets
all of it for free by using the same names:

- `.overlay` (add `.hidden` to hide) containing a `.card`
- `.how` with three `.step` tiles, each with `.demo`, `.t` (title) and `.d`
  (one sentence)
- `.big-btn` for the single primary action on a card
- `#hud` with `.badge` items, each holding a `.label` and a `.val`
- `.stat-chip` (with `.stat-label` and `.stat-val`) on the game-over card, and
  `.stat-chip.hi` for the best score
- a best score saved in `localStorage` under a key containing `best`

## Keyboard and touch

- Every control shows a 3px focus ring when reached by keyboard.
- Keep touch targets at 42px or more, the size of the settings button.
- The Arcade link, sound toggle and language switcher only appear while a card
  is showing, so they never cover the playfield.

## Sources

The method follows the audit, polish, animate and delight playbooks from
[Impeccable](https://github.com/pbakaus/impeccable). The "a hit needs a body"
rule comes from [pixelfx](https://github.com/patch-gg/pixelfx).
