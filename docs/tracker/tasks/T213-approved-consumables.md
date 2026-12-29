---
id: T213
title: Add the approved consumables
epic: E7
kind: build
status: done
depends_on: [D52]
version: beta
---

## Review brief

All six supplies are playable. Buy Patch kit and open Ship → Cargo on the map. In combat, try Phoenix Foam, clear its Overheat with Cold Snap, divert a volley with Decoy Crate, or trade shield points for energy with Pressure Valve. Chrome checks used staged shop rolls, damage, goods and a shield loadout.

**Exit Interview (D52)**. Try cancelling the preview, then mark a gun, shield or drone port. Victory packs it in exchange for the base credits if space remains. Bounties and bonus loot still apply. Escape pays nothing. Check whether the stats and trade are clear. Recovered guns use player mounts and compatible effects, without enemy-specific firing scripts.

The staged Corsair fight below traded 14 credits for a Twin autogun requiring six cargo units. Nanite paste separately spent three credits repairing two hull. No open decision remains.

**Pressure Valve** I recommend a stronger version for another playtest. Across 270 paired Act 1 fights, using it below two stored energy dropped ordinary wins from 210/240 to 200/240 and left piercing wins at 30/30. No paired win was faster. See the [setup](../../design/combat.md#one-use-supplies-t213). The approved numbers are unchanged.

![Compare the Twin autogun and shield before committing](../../design/pictures/t213-exit-choice.png)
![Victory with the gun packed and Nanite paste repair paid](../../design/pictures/t213-exit-reward.png)
![Twin autogun in the ship’s packed modules after the fight](../../design/pictures/t213-exit-cargo.png)
![Phoenix Foam in the randomized shop slot](../../design/pictures/t213-phoenix-foam.png)
![Use Patch kit from Cargo between nodes](../../design/pictures/t213-cargo.png)
![Four combat supplies with the foam description](../../design/pictures/t213-battle.png)
![Choose the good to divert the next volley](../../design/pictures/t213-decoy.png)
![After use, three shield points became six energy and the decoy is armed](../../design/pictures/t213-used.png)

## Goal

Add six approved one-use supplies.

## Requirements

- Patch kit, Phoenix Foam, Cold Snap, Decoy Crate, Pressure Valve and Exit Interview.
- Exit Interview: the owner prefers marking a module to marking the enemy. Ask what the mark gives before building that change.
- Pressure Valve: the owner finds it weak and situational. Report how it does in play.
- Patch kit is used between nodes, the others in battle.
- Follow each entry in `docs/content/` and the owner comment on it. Where a comment changes the entry, build the changed version and update the entry's text.
- Check the live code first. Don't add a `Rejected` or unreviewed entry.
- If an entry or comment needs a design choice it doesn't settle, ask the owner and carry on with the others.
- Mark what you add `In game`, keep reviews, ratings and comments, and run `npm run docs`.
- Art matches the procedural ships and stations.

## Done when

- All six can be bought, carried and used, each spends one unit, and each is refused when it can't be used.
- Tests cover each new effect, and `npm test` and `npm run typecheck` pass.
- The review brief has in-game screenshots of the new content.

## Progress log

- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Implemented and browser-tested five supplies. Docs, build (existing size warning), typecheck, 564 tests and 270 paired fights passed. Exit Interview remains pending the D52 decision. After that, implement and verify its reward, refusal and escape paths.
- 2026-12-27, owner answered D52 in chat. Ready to implement the remaining supply.
- 2026-12-28, `main`. Started implementation.
- 2026-12-28, `main`. Implemented D52. All six supplies are playable. Verified a staged Chrome purchase, cancellation, Corsair victory and packed gun. Tests cover installation, exact space, full hold, bonuses, escape and losses. Docs, build (existing chunk warning), typecheck and 593 tests passed. Pressure Valve remains unchanged pending playtesting. Enemy-only firing scripts do not transfer.
