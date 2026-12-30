---
id: T272
title: Create four enemy factions with an example fleet
epic: E7
kind: build
status: in_review
depends_on: []
version: beta
---

## Review brief

**Which existing enemies should carry the four factions into battle?** I recommend seven ordinary enemies across all three acts. Keep the existing encounter schedule. The seed chooses the enemy as today, and its faction supplies its look and bonus.

- **Armrest Liberation Front** takes the Scrap skiff and Ore crawler.
- **Unflinching Dominion** takes the Lancer interceptor and Bastion picket.
- **Omnigrasp Holdings** takes the Static wisp and Corsair cutter.
- **The Long Table** takes the Cinder moth.

This uses all five current families, splitting Arc between the Dominion and Omnigrasp. Leave drone specialists, escorts, elites, station fights and event ambushes alone for the first pass. All four can appear without tying a faction to a particular exit.

**Why seven?** On 1,000 seeded Act 1 maps, 826 had a connected route through all four with these seven types. Using just the first ship listed for each faction gave 480. Adding the Scrapper tender and Pyre carrier raised it to 950, but would also change a drone fight and an elite. These are possible paths, before fuel and survival. No single run is guaranteed all four.

**Accepting this card** settles the placement plan for T273. The four [catalogue entries](../../content/factions.md) need their own verdicts before implementation. The fleet pictures below are the existing studies. The game is unchanged. The bonuses still need simulation. One isolated Cinder moth hit on bare hull could go from 4 total damage to 7 because the gun already deals the minimum direct damage.

At the same scale, a starting ship, the current Corsair cutter and the proposed Omnigrasp line ship.

![A starting ship, today's Corsair cutter and the Omnigrasp line ship](../../design/pictures/t272-compare.png)

### Armrest Liberation Front

On a nine-hour shuttle, two strangers both wanted the middle armrest. That was forty years ago. There is now a fleet, a flag and a bitter split over the left one.

- **Momentum.** Their guns reload 10% faster for every 10 seconds the fight lasts, up to 40%.
- **You can:** End it early by putting energy into guns from the start, or keep a burst such as a stored Plasma shot. Slow, Brownout and Stun offset the speed. A slow, defensive ship should expect the late fight to hurt.
- **Ships:** Junker hulls patched with other people's plating, cloth banners, megaphones at the bow and a padded armrest bolted along the spine. Strongly Worded Letter (light), Elbow Room (line), Minutes of the Last Meeting (heavy).

![Armrest Liberation Front: light, line and heavy](../../design/pictures/t272-fleet-armrest.png)

### Unflinching Dominion

Grand Marshal Brannoc, the Tallest Man Ever Measured By His Own Staff, conquered three moons after one of them failed to laugh. Every ship wears his medals. Do not mention the chin.

- **Parade armour.** They have 1 plating until half hull. Then the armour comes off and their guns reload 25% faster.
- **You can:** Hit hard, since plating barely touches big shots. Save stored energy and consumables for the second half, and move energy to shields when the tantrum starts.
- **Ships:** Two enormous chest plates and a cleft chin in front, a needle of a hull behind, a crown, a dress plume and rows of medals. Very Big Boy (light), Absolutely Not Compensating (line), The Marshal's Own Chin (heavy).

![Unflinching Dominion: light, line and heavy](../../design/pictures/t272-fleet-dominion.png)

### Omnigrasp Holdings

They bought their home world and now rent it back to themselves. War is filed under customer acquisition. Every ship is a department, and every department has a target.

- **Itemised damage.** Each of their shots that reaches your hull charges you 2 credits, up to 14 a fight. They take only what you have.
- **You can:** A shot stopped by shields or dodged costs nothing. Kill them before the bill mounts, or spend your credits at a shop first: an empty account pays nothing.
- **Ships:** Square freighters stacked with other people's containers, grabbing arms and a price ticker along the flanks. The biggest stacks its containers into a quarterly growth chart. Convenience Fee (light), Terms and Conditions (line), Quarterly Results (heavy).

![Omnigrasp Holdings: light, line and heavy](../../design/pictures/t272-fleet-omnigrasp.png)

### The Long Table

The galaxy's most refined civilisation has 11,000 words for seasoning and one for you: the second course. They would never blow you up. It ruins the texture.

- **Low and slow.** Each of their shots that gets past your shields adds 1 Overheat. Those shots deal 1 less damage, to a minimum of 1.
- **You can:** Keep at least one shield point after the hit to prevent Overheat. Cold Snap, Emergency vent and Heat reclamator deal with the stacks that do.
- **Ships:** Copper saucers under a silver cloche, a saucepan handle for a tail, forks for guns and a great deal of steam. Amuse-Bouche (light), Second Helping (line), The Main Course (heavy).

![The Long Table: light, line and heavy](../../design/pictures/t272-fleet-table.png)

### A route to check in T273

Take the first connection at every jump on seed 1. The Ore crawler at jump 1, Cinder moth at 2, Static wisp at 5 and Bastion picket at 11 would show all four factions. Look for the same identity in the sensor and in battle. For eligible jumps in each act, open **About this page and its rules** in the [faction catalogue](../../content/factions.md).

## Goal

Enemies belong to factions with their own humour, bonus and ship style.

## Requirements

- Owner request (2026-12-30): "create factions for enemies - in the scope of this task, we will create 4 different factions, with some funny backstory", "Give them thematic bonuses and a style for their ships. Create an example fleet".
- The four factions:
  - A revolutionary faction that fights for inane, mundane reasons.
  - A dictatorship or empire that tries to be manly and show strength, but is very sensitive and insecure.
  - Super greedy corporate aliens.
  - An alien culinary civilization that fantasizes about eating you. Humans are a delicacy among them.
- Each faction has a funny backstory, a thematic bonus and a ship style.
- An example fleet shows the ships. Read as pictures of example ships for every faction, which the request asks for ahead of approval. They are studies, not game assets.
- Say how the four relate to the five enemy families in the game today (T171): replace them, join them or reskin them.
- This is a proposal for review. Putting the factions into battles is later work, after you approve them.

## Done when

- The review card shows all four factions with backstory, bonus, ship style and pictures of the example fleet, readable without opening another page.
- Each bonus says what it does to a fight and what the player can do about it.
- Run `npm test` and `npm run typecheck`.

## Owner note

ok, make sure you reskin existing enemies (not necessarily all of them). We should see the factions appearing in game though

## Progress log
- 2026-12-30, `main`. Built by the work-on-ready run, starting 16:46 UTC; the claim was recorded at handoff. Four faction proposals in docs/content/factions.md (backstory, bonus, counterplay, ship style, example fleet), fleet studies drawn by tools/art/factionStudy.ts, relation to the five families and two questions on the review card. Text and studies only; no game code. Follow-up T273 waits on this task. npm test 872 pass, typecheck clean. No bonus simulated.
- 2026-12-30, `development`. Reopened by the owner note; redrawing the fleets from the ship generator. Claim recorded after work began at 18:19 UTC.
- 2026-12-30, `development`. deleted the side-view studies; redrew four fleets (light, line, heavy) from the ship generator with faction parts built on top, using new src/scenes/art/relief.ts (tested). factions.md points at the new pictures; review card rewritten. npm test 875 pass, typecheck clean. Not checked: the ships inside a battle screen. No game code uses them.
- 2026-12-30, `development`. Claimed for the owner note: edge faction parts in a darker shade of their own colour instead of black.
- 2026-12-30, `development`. Owner note: added edge() to relief.ts, so parts are edged in a darker shade of their own colour and only grey material keeps near-black; the study edges its hulls the same way; redrew all five pictures; wrote the rule into art-style.md. npm test 902 pass, typecheck clean. Game art is unchanged.
- 2026-12-30, `development`. Reopened after the owner chose reskins. Check the proposed hosts against seeded encounters and update the placement recommendation and T273 handoff. No new art or gameplay in this proposal.
- 2026-12-30, `development`. Proposed seven ordinary enemy reskins using the current encounter bands. Two independent traversals of Act 1 seeds 1–1,000 found a single route through all four on 826 maps. Verified the four seed 1 encounters by entering each from a staged neighbouring node. Typecheck and all 906 tests passed. Chrome checked the five existing images in My queue, both tables and the four pending catalogue entries. No new art, combat implementation, balance simulation or full playthrough. Next, review the placements and individual factions before T273.
