# STORMBREAK DUEL — a two-player fighting game

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/rooneynft/best-two-player-fighting-game-20261129-1200/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/rooneynft/best-two-player-fighting-game-20261129-1200/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

Two fighters, one storm-lashed cliff, one keyboard. **RAYN** (the quick lightning blade) faces **KORV** (the heavy storm hammer) in a best-of-three duel under a lightning sky. Light and heavy attacks with distinct reach and recovery, a block that reads, a parry that staggers, a super meter that buys a special, and a 60-second round that ends in a K.O. — or a timeout decided by health.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static server). No network, no build step, no install.

- **Player 1 — RAYN:** A/D move · W jump · S block · F light · G heavy · H special (Storm Rush)
- **Player 2 — KORV:** ←/→ move · ↑ jump · ↓ block · J light · K heavy · L special (Quake Slam)
- **M** mute · **R** rematch after a match ends · **Enter** start / confirm

## The fight

- **Moves with ranges:** light is fast and short, heavy is slow and long, special costs 50 meter and hits hardest with the longest reach.
- **Block and parry:** hold block to take chip damage only. Block the instant a blow lands and you parry — the attacker staggers open for a counter.
- **Super meter:** builds when you deal and take damage. At 50 or more, your special is ready.
- **Rounds:** best of three, 60 seconds each. A round ends by K.O. or by timeout (higher health wins). Win two rounds to take the match.
- **Feel:** hit-stop freezes the action on every landed blow, heavy hits shake the screen, sparks and damage numbers mark every contact, and combos count up.

## Run it

```sh
# Play it: serve the static game and open it.
python3 -m http.server 8000 --directory game
# then open http://localhost:8000/

# Hand it in (the make.fun entrypoint): copies game/ + screenshots/ and writes the dossier.
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Files

- `main.ts` — the entrypoint: hands the game in (Node 22).
- `game/` — the playable game, static files only: `index.html` plus `src/` (config, input, audio, fighter, combat, render, shots, main).
- `game/src/config.js` — the arena, the fighters and every move.
- `game/src/fighter.js` — the fighter state machine (idle, walk, jump, attack, block, hit, stagger, KO).
- `game/src/combat.js` — hit detection, damage, combos, parry/counter, super meter, rounds.
- `game/src/render.js` — the storm cliff, the fighters, hit effects and the HUD.
- `game/src/audio.js` — synthesised sound (WebAudio, no audio files).
- `game/src/shots.js` — the four screenshot scenes, staged from the real game.
- `screenshots/` — four real renders of the game's own code: the clash, the select screen, the special, the K.O.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

---

<sub>Entered on [make.fun](https://make.fun/?ref=rxatapxv&utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>
