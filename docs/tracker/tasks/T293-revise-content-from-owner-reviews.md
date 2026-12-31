---
id: T293
title: Revise content from your reviews
epic: E7
kind: build
status: in_review
depends_on: []
version: beta
---

## Review brief

I applied your comments and flags to 34 catalogue entries. All of them are back in [Revised](http://localhost:5180/#/approvals/revised) with no verdict or score, and each card keeps your earlier verdict and comment. No game code or art changed.

**Entries you had approved need a new verdict.** That includes four you rated 4: Blood lance, Chain reaction, Scar tissue and The grafting table. The batch tasks build them only if you approve the new text.

| Entry | Now says |
| --- | --- |
| Overvolt rails | “Charging at the maximum rate” wording |
| Point-defence turret | Every 12 seconds, was 6 |
| Overhaul gantry | Your two largest modules, was one |
| Opening salvo | Only your first volley of the fight doubles |
| Spite dynamo | Now a station upgrade |
| War chest | +1 damage per 40 credits held, up to 2 |
| Scar tissue | +4 maximum hull and repairs 4 |
| Chain reaction | Half a charge, was a full charge |
| Lucky seventh | Renamed Lucky fifth: every 5th volley crits |
| Mirror coating | Now a shield that returns half of what it absorbs |
| Return to Sender | 3 reflective shield points |
| Last Cartridge | Free volley at double damage, no Overheat |
| Hotwire | Charges every powered weapon |
| Pressure Valve | 4 energy, plus 2 per shield point given up |
| Loose change | 1 credit per 5 free cargo at a shop, up to 8 |
| Lone star | Your only gun charges 35% faster |
| Backseat gunner | 40 credits, exotic shop only |
| Ramming jets | Each dodge adds 2 damage to the next volley |
| Blood lance | No repair limit |
| Rail freight cradle | +3 cargo per empty deck cell |
| Salvage drone port | 1 Scrap per 5 unshielded enemy damage |
| Scrap furnace | Burns Scrap, falls back to fuel |
| Dreadnought core | 25% cheaper shots for large weapons |
| Breeder core | Proposed name: Miser core |
| Needle screen | 2 charges that cap a hit at 1 damage |
| Thermal jacket | Every hit adds Overheat, not only the first |
| Hot manifold | Renamed Turbocharger: +1 energy, 25% more fuel burn |
| False floor | Trade goods sell for 25% more |
| Autoloader | Each shot charges your slowest other gun |
| Swarm manifold | Faster charging even with no one-cell modules |
| The grafting table | Splinter does half damage to untargeted enemies |
| Chop shop | Costs 30 credits and your upgrades |
| Magnetar pass | Lasts the run, costs 4 maximum hull |
| Hollow floor | 10 cargo per cell, was 5 |

**Questions.** Each revision is judged on its own card. These are the places where I had to read into your comment.

1. Mirror coating. I made it the reflective shield and added a new ship mod, Polished hull, for “+1 damage above 3 shield points”. Is that what you meant? Suggested: yes.
2. Lone star. You offered two fixes. I took faster charging with no extra projectile. Suggested: keep it.
3. Backseat gunner is “sold in an exotic shop”, which does not exist. Should I propose that shop? Suggested: yes, before this mod is built.

Not changed: Survey warrant, Cold rivets and Dented recorder were already replaced in T156. Older comments on entries in the game already show in their text.

Accepting this task means the revisions read your feedback correctly. It approves no entry.

## Goal

The catalogues reflect your latest reviews.

## Requirements

- Owner request (2026-12-31): “for beta: update content based on reviews”.
- Follow the [revision workflow](../../content/README.md#revising-content): apply actionable comments and flags, keep earlier feedback and leave playable content alone.

## Done when

- Every entry with unapplied actionable feedback is revised and waits for a fresh verdict.
- `npm test` and `npm run typecheck` pass.

## Progress log

- 2026-12-31, `development`. Revised 34 entries and added Polished hull in docs/content/, and repointed the Mirror coating link in docs/design/archetypes.md. A parser check found all revised cards without a verdict, rating, flags or comment. Breeder core is in the game, so its new name is a proposed field and its heading is unchanged. Not checked: the queue in a browser, balance and the new numbers. Uncommitted.
- 2026-12-31 `development`: your later reviews asked for four more changes, now reissued for your verdict: [Lucky fifth](../../content/items.md) and Opening salvo say they crit, War chest has no cap, and Chop shop (rated 2, underpowered) costs 15 credits and keeps your upgrade count. Recorded that a crit is double damage in the module mechanics and combat docs. `npm test` passes.

