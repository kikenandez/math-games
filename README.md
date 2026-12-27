# Math Arcade

A handcrafted collection of browser-native math arcade games.

**by [kikenandez](https://www.patreon.com/c/kikenandez)**

If you enjoy these games, please consider [supporting on Patreon ❤](https://www.patreon.com/c/kikenandez).

---

## Games

| Game | Mechanic |
|------|----------|
| Numberfall (Le camion) | Type the answer before cargo crates hit the road |
| Math Invaders (Les soucoupes) | Vaporize alien expressions before they breach the line |
| Box Factory (L’usine) | Click rule-matching boxes; chains arm a typed defuse |
| Balance Scale (La balance) | Logic puzzles — deduce hidden shape values |
| Frog Hop (La grenouille) | Hop through traffic, ride logs, and choose rule-matching numbers |
| Pyramid Hop (La pyramide) | Iso-pyramid hop with direction-based +1 / −1 math |
| Meteor Watch (Les météores) | Defend 6 cities — chain blasts for combo score |
| Space Rocks (Le vaisseau) | Shoot only the rocks matching the target answer |
| Math Snake (Le serpent) | Eat only apples that match the active rule |
| Mole Tap (Les taupes) | Whack only the numbers that satisfy the rule |
| Math Match-3 (Les tuiles) | Swap adjacent tiles to clear rule-matching lines |
| Math Tower Defense (Les tours) | Place operator towers to reduce enemies to zero |
| Paratroopers (Les parachutistes) | Shoot target letters while rescuing friendly look-alikes |
| Letter Tap (Tape-lettre) | Tap target letters and ignore b/d/p/q look-alikes |
| Recall Crates (La caisse) | Memorize a letter sequence and type it back before landing |
| Bee Buzz Says (L’abeille a dit) | Repeat the bee's honeycomb letter trail in order |
| Bid Challenge (Les enchères) | Sealed-bid auction for 2–4 players: build the best holiday resort with 20 stars |

## Running locally

Open `index.html` in a browser. Everything runs client-side — no server needed.

## Controls shared by every game

- **◀ Arcade** (bottom-left) returns to the hub. It appears on title, briefing, and game-over screens and hides during play, alongside the sound and language controls, so it never covers on-screen buttons.
- **M** toggles sound at any time, including mid-run.

## Languages

The arcade supports English, French, and Spanish. It opens in the browser's language when that is one of the three, and in English otherwise. The language switcher in the bottom-right corner, or a link ending in `?lang=fr`, `?lang=es` or `?lang=en`, overrides that and is remembered.

## Design

The shared look, type sizes and motion rules are in [DESIGN.md](DESIGN.md). Every game page loads `arcade-polish.css` and `arcade-juice.js`, which give title cards, buttons, HUD numbers and new best scores their motion, and respect the system's reduced-motion setting.

## Publishing

This project is plain HTML, CSS, and JavaScript. No build step is required.

Deploy the repository root to any static host:
GitHub Pages, Netlify, Vercel, Cloudflare Pages, S3 + CloudFront, or a plain VPS.

## License

[CC BY-NC-SA 4.0](LICENSE) — source-available. Non-commercial use only. Credit `kikenandez` if you redistribute or build on this work.
