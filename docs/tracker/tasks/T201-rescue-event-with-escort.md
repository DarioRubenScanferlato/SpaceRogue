---
id: T201
title: Add a rescue event whose survivor escorts the player
epic: E5
kind: build
status: todo
depends_on: [T199, T200]
version: beta
---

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
