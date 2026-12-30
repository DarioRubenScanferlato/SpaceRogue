---
id: T200
title: Add small support enemy ships for multi-enemy fights
epic: E4
kind: build
status: done
depends_on: [T199]
version: beta
---

## Review brief

Two support roles now fly with a main enemy in about one fight in five after the first jump. The **Repair tender** restores 2 hull to its leader every 8 seconds. The **Jammer picket** cuts your reactor output with a weak pulse. Both are drawn at half size in the leader's colours, and the leader gives up some hull to make room. Scans name the support ship.

In matched simulations each stays within six points of the lone leader's win rate and 1.3 hull lost in every act. That used default power and fixed targeting.

Do the two roles make you choose a target? I suggest keeping both and judging the repair rate in play, since it matters most against slow guns. Both are new entries on the [enemy page](http://localhost:5180/#/wiki/docs/content/enemies.md) for your review.

![Repair tender in a fight](../../design/pictures/t200-repair-later.png)
![Repair tender destroyed](../../design/pictures/t200-repair-dead.png)
![Jammer picket in a fight](../../design/pictures/t200-jammer-later.png)
![Jammer picket destroyed](../../design/pictures/t200-jammer-dead.png)

## Goal

Give multi-enemy fights smaller ships that support a main enemy, so they aren't just two full ships.

## Requirements

- Add smaller support ships that look and feel weaker than a normal enemy: smaller generated hulls, less health and lighter equipment.
- Give them at least two distinct support roles. Suggestions: repairs or shields an ally, launches drones, applies a status effect, or adds light fire.
- Match the faction of the ship they escort (T171). Use the procedural ship generator, with no hand-drawn art.
- Add each as an entry in the enemy wiki for the owner to review.
- Keep the fight's total difficulty at the single-fight level for its place.

## Done when

- Each support role appears in a seeded fight and can be destroyed, with screenshots.
- The sim report shows the fights with support ships stay within the difficulty of their rating.
- `npm test` and `npm run typecheck` pass.

## Progress log

- 2026-12-30, `main`. Started: two support roles that fly with a main enemy.
- 2026-12-30, `main`. Added `src/game/support.ts`, a `mends` enemy weapon, half-size drawing, map scan names, wiki entries and `tools/sim/support.ts`. `npm test` and typecheck passed. Chrome fought both roles from real seeded map nodes and destroyed each. Not checked: a full run, or a skilled targeting policy.
