---
id: T201
title: Add a rescue event whose survivor escorts the player
epic: E5
kind: build
status: done
depends_on: [T199, T200]
version: beta
---

## Review brief

A new event, **Under fire**, lets you help a courier fight a raider. If it survives the win it flies with you until the next act, shoots on its own and takes some of the enemy's fire. It has no picture of its own until you approve the entry on the [events page](http://localhost:5180/#/wiki/docs/content/events.md).

The escort is stronger than I expected. On matched Act 1 starts, boss wins rise from 38% to 74% with it, and hull lost in ordinary fights drops from 6.8 to 4.2. That is already the weaker version I tried: 6 hull, 1 damage every 5 seconds and a 20% chance to draw a volley. Is that the right size of reward for one optional fight? I suggest playing it once, and if it feels too strong, making the escort leave after the boss fight starts or lowering its share of enemy fire.

![The escort in a later fight](../../design/pictures/t201-later.png)
![After the rescue](../../design/pictures/t201-map.png)
![It leaves at the next act](../../design/pictures/t201-act2.png)

## Goal

A new random event: save someone from a pirate, and they repay you by flying with you until the next act.

## Requirements

- The event shows someone fighting a pirate. Helping starts a three-ship fight with them on the player's side. Leaving them is a choice too.
- If they survive and you win, they escort you through the rest of the act and fight alongside you, on their own, in later fights including the boss. They leave when the next act starts. In the last act they stay until the run ends.
- They are about as strong as a support ship (T200), not a second player ship.
- Suggestions: enemies can target them, they are gone for good if destroyed, and they repair to full between fights.
- Show the escort on the map or ship panel. The escort is saved in the run state.
- Add the event to the wiki for review. Don't draw bespoke event art until the owner approves the entry.

## Done when

- The whole story plays in the browser: rescue, a later fight with the ally, and leaving at the act change, with screenshots.
- Tests cover declining, the ally dying, losing the rescue fight, the act change and determinism.
- The sim report shows how much the ally raises win rate.
- `npm test` and `npm run typecheck` pass.

## Progress log

- 2026-12-30, `main`. Started implementation.
- 2026-12-30, `main`. Added `src/game/ally.ts`, the escort in combat and run state, the Under fire event, its battle drawing, map label and `tools/sim/escort.ts`. The simulator's cautious policy now skips the rescue fight. `npm test` 740 passed, typecheck clean. In headless Chrome on a shortened copy of the run (three jumps, a 1-hull boss): rescue, a later fight with the escort, boss and the act change. Not checked in the browser: the escort being destroyed.
