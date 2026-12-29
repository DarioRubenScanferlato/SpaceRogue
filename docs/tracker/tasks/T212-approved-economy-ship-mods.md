---
id: T212
title: Add the approved economy and salvage ship mods
epic: E7
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

All eight approved mods are available. Survey warrant stays out. Its two replacements let you scout stock or earn 9 credits each time you leave a map shop without buying or selling. Click STOCK to pin the list, then compare it with the shop on arrival. The chit pays 2 credits per jump. Rerolls and refits alone keep the clean rebate.

**Review question** Does 20 credits feel right for Salvage bond? I recommend this trial price, down from 24. It breaks even in four undamaged non-boss wins or ten damaged wins. Overheat counts even if repaired. Paste spends 3 credits from the pre-reward balance when it can repair hull.

**Checks** Chrome purchases used staged stock and credits, followed by a staged route with three prior jumps. The predicted stock matched on arrival. The staged win shows five damage, a two-point repair and scrap from both mods. Tests cover a free fourth volley at zero ammo, cargo overflow and repeat previews. Long-run economic balance remains untested.

![Nanite paste, Salvage bond and Spare breech](../../design/pictures/t212-store0.png)
![Clean-hands rebate, Manifest reader and Recycler](../../design/pictures/t212-store3.png)
![Fuel rebate chit and Salvage clamps](../../design/pictures/t212-store6.png)
![Pinned shop manifest before travel](../../design/pictures/t212-preview.png)
![Matching shop after four counted jumps and eight credits earned](../../design/pictures/t212-arrival.png)
![Damaged win with paste, bond, Recycler and clamps](../../design/pictures/t212-salvage.png)

## Goal

Add eight approved ship mods that reward how a run is managed.

## Requirements

- Nanite paste, Salvage bond, Spare breech, Clean-hands rebate, Manifest reader, Recycler, Fuel rebate chit and Salvage clamps.
- Salvage bond: the owner finds the price steep and suggests it still pays 2 credits after a fight with damage.
- Survey warrant is also marked approved, but its owner comment split it into Clean-hands rebate and Manifest reader. Don't add it as a third mod.
- Follow each entry in `docs/content/` and the owner comment on it. Where a comment changes the entry, build the changed version and update the entry's text.
- Check the live code first. Don't add a `Rejected` or unreviewed entry.
- If an entry or comment needs a design choice it doesn't settle, ask the owner and carry on with the others.
- Mark what you add `In game`, keep reviews, ratings and comments, and run `npm run docs`.
- Art matches the procedural ships and stations.

## Done when

- All eight can be bought or awarded and pay out as written, without paying twice or on fights and shops that don't count.
- Tests cover each new effect, and `npm test` and `npm run typecheck` pass.
- The review brief has in-game screenshots of the new content.

## Progress log

- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Added all eight approved mods, icons, preview and persistent volley, damage and travel counts. Docs, build (existing size warning), typecheck, 559 tests and Chrome purchase, map, shop and result checks passed. Trial bond price 20 awaits playtest.
