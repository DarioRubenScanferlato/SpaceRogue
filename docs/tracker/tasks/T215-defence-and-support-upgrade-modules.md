---
id: T215
title: Add the defence and support upgrade modules
epic: E4
kind: build
status: done
depends_on: [T214]
version: beta
---

## Review brief

Accepting this adds all five [approved support modules](../../content/modules/upgrade-modules.md) to beta shops. Field spacer adds empty capacity. Fast fuse helps on the first break. Copper braid cuts gun and shield costs. Vector vanes increase active evasion. Slipstream coil cuts upkeep and gives shield progress on a dodge with a linked drive running. 1 second cooldown.

Try moving Field spacer off the Pip screen and back. In combat turn Vector jets off and on to compare evasion. The screenshots use staged shop offers and two arranged decks on a generated hull. Tests cover activation, limits and cooldowns. Long-run balance remains untested. No open decision.

![Field spacer, Fast fuse and Copper braid in Outfit](../../design/pictures/t215-store.png)
![Slipstream coil and Vector vanes in Outfit](../../design/pictures/t215-coil-shop.png)
![Move Field spacer to increase capacity from one to three](../../design/pictures/t215-preview.png)
![Pip screen with three linked upgrades](../../design/pictures/t215-shield.png)
![Coil linking jets and shield](../../design/pictures/t215-coil.png)
![Jet upkeep and base evasion with both bonuses listed](../../design/pictures/t215-jets.png)
![Active jets bring total evasion to 30% while the shield starts with one of three points](../../design/pictures/t215-running.png)

## Goal

Add the other five approved upgrade modules, for shields, thrusters and energy use.

## Requirements

- Field spacer, Fast fuse, Vector vanes, Copper braid and Slipstream coil.
- Slipstream coil: word its limit as a 1 second cooldown.
- Follow each entry in `docs/content/` and the owner comment on it. Where a comment changes the entry, build the changed version and update the entry's text.
- Check the live code first. Don't add a `Rejected` or unreviewed entry.
- If an entry or comment needs a design choice it doesn't settle, ask the owner and carry on with the others.
- Mark what you add `In game`, keep reviews, ratings and comments, and run `npm run docs`.
- Art matches the procedural ships and stations.

## Done when

- All five work beside their targets, respect the evasion and energy limits, and show what they boost.
- Tests cover each new effect, and `npm test` and `npm run typecheck` pass.
- The review brief has in-game screenshots of the new content.

## Progress log

- 2026-12-28, `main`. Started implementation.
- 2026-12-28, `main`. Implemented all five approved support modules, linked stat previews and battle effects. Chrome verified five purchases, positioning, pinning and active evasion with staged stock and decks. Docs, build (existing size warning), typecheck and 603 tests passed. No long-run balance pass.
