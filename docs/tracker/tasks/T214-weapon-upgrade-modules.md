---
id: T214
title: Add upgrade modules with the four weapon boosters
epic: E4
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

Four approved removable boosters are available. Punch die buffs the first shot, Long-cycle governor reduces a slow gun’s cooldown or precharges a fast one, and Salvage breech makes each adjacent ammo gun’s third volley free. Siege cradle boosts heavy guns and discounts energy when the connected reactor also touches it. Copies do not stack. Paid upgrades stay with the gun.

**D53 decided.** Siege cradle is now a rotatable two-cell strip. The price and both bonuses are unchanged. In the example below, it gives the Ion cannon +2 first-shot damage and reduces its energy cost from 12.5 to 10.5. Adding Punch die brings the first hit to 8.

**Try it** Move a booster beside a weapon, then pack it. Watch the preview and inspect the gun on the deck, in the ship panel and in combat. Gold edges identify affected modules and green contacts indicate a reactor pair. Chrome checks used staged shop stock, credits and a generated hull fitted for the comparison. Tests cover rotation, packing, independent counters, first-shot misses and reactor assignment. Both strip orientations are tested.

![Three weapon boosters with their grid sizes](../../design/pictures/t214-store.png)
![Siege cradle touching its weapon and reactor](../../design/pictures/t214-siege.png)
![Moving Punch die beside the Ion cannon previews first-shot damage changing from seven to eight](../../design/pictures/t214-preview.png)
![Both active effects in the ship panel](../../design/pictures/t214-modal.png)
![The same damage and energy cost in combat](../../design/pictures/t214-battle.png)

## Goal

Add the upgrade module type, which boosts its neighbours on the grid, with the four approved weapon boosters.

## Requirements

- Add adjacency as described at the top of `docs/content/modules/upgrade-modules.md`: it works across rotated shapes, packed modules do nothing, different boosters combine, copies don't stack and boosters don't boost each other.
- Punch die, Long-cycle governor, Salvage breech and Siege cradle.
- Show on the deck and on hover which neighbours each one boosts.
- Owner comments to apply: word Salvage breech as \"every 3rd shot of an adjacent ammo weapon doesn't require ammo\". On Siege cradle the owner asks why it is so large, so ask about a smaller shape.
- Follow each entry in `docs/content/` and the owner comment on it. Where a comment changes the entry, build the changed version and update the entry's text.
- Check the live code first. Don't add a `Rejected` or unreviewed entry.
- If an entry or comment needs a design choice it doesn't settle, ask the owner and carry on with the others.
- Mark what you add `In game`, keep reviews, ratings and comments, and run `npm run docs`.
- Art matches the procedural ships and stations.

## Done when

- All four can be bought, placed, turned and moved, and the boost follows the neighbours in battle.
- Tests cover each new effect, and `npm test` and `npm run typecheck` pass.
- The review brief has in-game screenshots of the new content.

## Progress log

- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Implemented the four approved baseline boosters with contact markers, placement comparisons, hover and combat stats. Chrome checked four purchases, move preview, stacking and the ship and combat panels. Docs, build (existing size warning), typecheck and 587 tests passed. D53 requests review of a smaller cradle.
- 2026-12-27, `main`. Started implementation.
- 2026-12-28, `main`. Applied D53. The two-cell Siege cradle rotates and keeps both bonuses. Verified purchases, placement, ship panel and battle in beta and refreshed screenshots. Docs and build passed with the existing bundle warning. Retried the interrupted worker timeout and verified typecheck and 588 tests.
