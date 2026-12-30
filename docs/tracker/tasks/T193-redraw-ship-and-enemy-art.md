---
id: T193
title: Redraw the remaining hand-drawn ships and enemies procedurally
epic: E8
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

Every enemy is now drawn by the ship generator, including event fights, station guards, the Dreadnought and the Wooden frigate. Each keeps the same picture for the same enemy and build. The Dreadnought gets a dark, broad hull and the frigate gets plank seams so both stay recognisable. Stats and rules are unchanged.

Do the boss and the frigate look distinct enough? I suggest accepting them and naming any that read wrong.

![Dreadnought before](../../design/pictures/t193-boss-before.png)
![Dreadnought after](../../design/pictures/t193-boss.png)
![Wooden frigate guard before](../../design/pictures/t193-guard-before.png)
![Wooden frigate guard after](../../design/pictures/t193-guard.png)
![Pyre carrier guard before](../../design/pictures/t193-guard2-before.png)
![Pyre carrier guard after](../../design/pictures/t193-guard2.png)
![Event fight cutter before](../../design/pictures/t193-event-before.png)
![Event fight cutter after](../../design/pictures/t193-event.png)
![Wiki enemy page](../../design/pictures/t193-wiki.png)

## Goal

Retire the old hand-drawn ships, so every ship the player or the wiki shows looks generated.

## Requirements

- Match the procedural ships (`src/scenes/art/generatedShip.ts`, `shipPalettes.ts`) and space stations (`station.ts`): pixel scale, palettes, shading and mechanical detail.
- Beta map battles already use generated fleets (T171). The Wooden frigate, bosses, station guards and event fights can still use the hand-drawn path in `ships.ts`. So do the wiki's ship and enemy pages.
- Keep a boss or special enemy recognisable, and keep the same picture for the same seed.
- This changes art only. Enemy stats and rules stay as they are.

## Done when

- Every enemy that can appear in a beta run, and every ship and enemy entry in the wiki, is drawn by the procedural generator.
- Screenshots of the boss, a station guard, an event fight and the wiki enemy page are in the review brief.
- `npm test` and `npm run typecheck` pass.

## Progress log

- 2026-12-30, `main`. Started: draw every remaining hand-drawn ship and enemy with the procedural generator.
- 2026-12-30, `main`. Removed the hand-drawn enemies; `lookOfEnemy` gives ungenerated ones a fixed frame. The battle screen sizes every enemy the same way. `npm test` (690) and typecheck passed. Chrome showed the boss, both guards, a cutter and the wiki page; the fights were staged by swapping the boss in a scratch copy. The fixed player hull drawing in `ships.ts` stays for test designs; no beta ship uses it.
