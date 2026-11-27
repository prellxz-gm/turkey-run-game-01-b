# Hide & Gobble — a turkey stealth escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/prellxz-gm/turkey-run-game-01-b/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/prellxz-gm/turkey-run-game-01-b/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

Thanksgiving is coming, and you are the turkey. **Hide & Gobble** is a top-down
stealth escape game: sneak past the farmer and his vision cone, hide in haystacks
and bushes, drop corn decoys to lure him away, collect 3 golden corn to unlock the
kitchen gate, then dash past the glowing oven and the patrolling carving knife to
slip out the back door. Get caught three times and you are dinner.

## How to play

- **Move:** WASD / Arrow keys, or click anywhere to walk there
- **Sprint:** hold Shift (drains stamina, recovers while walking or hiding)
- **Decoy:** C drops a corn trail that lures the farmer away (3 per run)
- **Hide:** stand inside a haystack or bush — the farmer walks straight past
- **Pause:** P — **Mute:** M — **Restart:** R — **Start:** Enter / click

The farmer patrols, chases when he spots you, and searches the last place he saw
you when you break line of sight. Every golden corn you collect makes him faster.
Your best score is saved in your browser.

## Run it

```sh
# Serve the game/ folder with any static server, then open it:
python3 -m http.server -d game 8080
# open http://localhost:8080
```

No build step, no libraries, no network: vanilla JavaScript + Canvas 2D, all art
drawn in code, all sounds synthesized with WebAudio.

## Files

- `game/index.html` — page shell
- `game/src/config.js` — tuning, palette, constants
- `game/src/input.js` — keyboard + click-to-move
- `game/src/world.js` — farm layout, walls, hiding spots, gate, oven, knife lane
- `game/src/farmer.js` — patrol / chase / search AI and vision cone
- `game/src/render.js` — all canvas drawing: farm, kitchen, HUD, menus
- `game/src/audio.js` — synthesized sound effects (WebAudio, no audio files)
- `game/src/main.js` — game loop, states, scoring, screenshot states
- `main.ts` — the hand-in program (copies game/ + screenshots/, writes dossier.json)

## Bounty

Made for the [make.fun turkey escape game bounty](https://make.fun/bounty/turkey-run-game-01).

Referral code: `jyrqfb5w`
