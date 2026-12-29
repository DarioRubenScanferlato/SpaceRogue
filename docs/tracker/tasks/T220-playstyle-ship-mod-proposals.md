---
id: T220
title: Propose ship mods that change the playstyle
epic: E7
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

[Rate the ten new proposals in Batch 08](http://localhost:5180/#/wiki/batch-08). Each fits in one sentence. Batch 06 and its rejections are unchanged. These are text proposals only.

- **Common** — Loose change pays for flying light. Crash pads spend Scrap to cushion the first hull hit.
- **Uncommon** — Evasion dynamo turns dodges into stored energy. Mixed freight rewards bringing a variety of goods to market.
- **Rare** — Live escort turns active drones into armour. Lone star gives a single installed gun an extra projectile.
- **Legendary** — Cold fusion saves reactor fuel below half hull. Double shift combines both rest options but closes shop repairs.
- **Unique** — Backseat gunner fires a packed ammo weapon. Counterclaim reflects hull damage from enemy shots.

**Which would change your next purchase or route?** I recommend trying Lone star against a two-gun ship and Double shift on a shop-heavy route. Those decisions are visible before combat. The numbers and interactions have not been simulated. Accepting this pass closes the writing task. Approve individual mods in the wiki before implementation or artwork.

## Goal

Give the owner new ship mod proposals to review that change how a run is played, not only its numbers.

## Requirements

- Text only. Draw no art and change no game code until the owner confirms an entry.
- Read `docs/design/principles.md` first. Each entry trades off at least two resources.
- Follow the proposal format in `docs/content/README.md`: a rarity, a new shared `Batch` number, and an owner comment line.
- Spread the entries across Common, Uncommon, Rare, Legendary and Unique, with stronger or stranger effects as rarity rises.
- Keep existing entries and reviews unchanged.
- Each mod pushes a distinct way to play. Suggestions: all-guns, turtle shields, drone swarm, never dodge, trader, hoarder, risk near death, or short fights.
- Each changes a decision the player makes, and isn't just a percentage.
- Don't repeat existing entries.
- Propose at least two per rarity.

## Done when

- The entries can be rated in the content wiki, as one batch.
- The review brief lists them by rarity with the playstyle each supports, and links to the batch.
- `npm test` passes.

## Owner note

Overcomplicated and situational, do better

## Progress log

- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Added ten text-only playstyle proposals. Verified ten unreviewed Batch 06 cards, each with five rating choices. Typecheck and tests passed. No ratings submitted or gameplay implemented. Balance awaits review.
- 2026-12-29, `main`. Preparing one simpler text-only batch after rejection of Batch 06.
- 2026-12-29, `main`. Added ten text-only alternatives in Batch 08 with one-sentence effects, two per rarity. Preserved all previous entries and updated the T183/T204 catalogue introduction. Chrome showed ten pending cards, each with a limit and five rating buttons. Typecheck and 660 tests passed. No votes, art, gameplay or balance simulation.
