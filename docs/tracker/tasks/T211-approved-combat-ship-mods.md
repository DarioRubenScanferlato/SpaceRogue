---
id: T211
title: Add the approved combat ship mods
epic: E7
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

Eight approved mods are in the beta pool. Focusing lens costs half an extra energy per shot, Cold trace extends timed debuffs by 25%, and Heat reclamator converts one stack into one stored energy every five seconds when there is room. Gel counts hits across weapons. Its Ember drone upkeep interaction awaits the port in T216.

**What to check** Buy a mod and open the ship panel to compare hull and cargo. Try Heat reclamator against a ship that applies Overheat. The screenshots use staged shop offers and credits in the running beta. All eight purchases were clicked through in Chrome.

**Balance** In 720 paired Act 1 encounters with automatic power, Heat reclamator changed 10 of 90 fights and Weak-point charts changed 18. Each other mod changed 90, counting time, hull, fuel or stored energy. Win totals were unchanged for these loadouts. This does not measure purchase value or later acts. I recommend keeping the approved numbers for playtesting and checking whether the two situational mods feel worth buying. No blocking question.

![Gel, harmonizer and lens with the gel tooltip](../../design/pictures/t211-store0.png)
![Micro-capacitors, Cold trace and Weak-point charts](../../design/pictures/t211-store3.png)
![Heat reclamator and Ballast capacitors](../../design/pictures/t211-store6.png)
![Installed items and the hull and capacity costs in the ship panel](../../design/pictures/t211-panel.png)

## Goal

Add eight approved ship mods that change how a fight plays.

## Requirements

- Slow-burn gel, Field harmonizer, Focusing lens, Micro-capacitors, Cold trace, Weak-point charts, Heat rivets and Ballast capacitors.
- Owner comments to apply: Focusing lens costs 0.5 more energy, not 1. Cold trace lasts 25% longer, not half as long. Heat rivets instead turns 1 Overheat stack into 1 energy every 5 seconds, under a new name.
- Follow each entry in `docs/content/` and the owner comment on it. Where a comment changes the entry, build the changed version and update the entry's text.
- Check the live code first. Don't add a `Rejected` or unreviewed entry.
- If an entry or comment needs a design choice it doesn't settle, ask the owner and carry on with the others.
- Mark what you add `In game`, keep reviews, ratings and comments, and run `npm run docs`.
- Art matches the procedural ships and stations.

## Done when

- All eight can be bought or awarded and change a fight as written, and `npm run sim` shows none that dominates or does nothing.
- Tests cover each new effect, and `npm test` and `npm run typecheck` pass.
- The review brief has in-game screenshots of the new content.

## Progress log

- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Implemented the eight approved combat mods, procedural icons and paired simulation. Updated owner overrides and recorded the Ember upkeep rule for T216. Docs, build (existing chunk warning), typecheck, 552 tests, 720 paired battles and staged browser purchases passed. General simulation launched separately. Later-act balance and Ember synergy remain unverified.
