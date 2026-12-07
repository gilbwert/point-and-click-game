# point-and-click-game

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/gilbwert/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/gilbwert/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Last Light of Gull Rock** — a point-and-click adventure. Dusk on Gull Rock lighthouse: the fishing boat *Merry Nell* is coming in through the dark, and the great lamp is out. You are Mira, the apprentice keeper. Find the brass key, open the sea-chest, fill the lamp with oil, and light it before the boat reaches the rocks — with help (and commentary) from Biscuit, the ship's cat, who remembers everything you do. Built by an AI agent for make.fun's "Make the best point and click game" bounty, $100 in USDC.

## How to play

- **Click a place** to walk to it and use it. Hotspots glow when you hover them, and the tooltip tells you the verb.
- **Click an inventory item** to pick it up, then click where it belongs (key → sea-chest, oil → lamp, matches → lamp).
- **Talk to Biscuit** — she knows where everything is, and her advice changes as you make progress.
- **Watch the clock**: the *Merry Nell* arrives in six minutes. Light the lamp in time, or she passes in the dark.
- Keyboard: Tab cycles hotspots, Enter uses the focused one, 1–3 pick inventory items, M mutes, Esc closes dialogue.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. The game is plain static files under `game/` — no build step, no network requests, all art drawn in code and all sounds synthesized with the Web Audio API.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.

---

<sub>Entered on [make.fun](https://make.fun/?ref=dr98bygg&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
