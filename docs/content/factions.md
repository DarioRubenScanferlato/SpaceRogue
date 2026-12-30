# Enemy factions

Proposals (T272). Nothing here is in the game yet: putting approved factions into battles is T273. Entries follow the [proposal format](README.md#proposal-format).

## How they sit with today's five families

The owner chose to reskin existing enemies (T272). **Proposed first pass for T273** — use seven ordinary types. Keep their place in the encounter draw. Each gets the faction’s livery and bonus, while its guns, warning cues, rewards and battle role still identify the underlying type. Keep the faction name visible before and during combat. The sensor and the ship in battle should agree on the same seeded hull and class (D43).

| Faction | Existing enemies | Act 1 jumps | Act 2 jumps | Act 3 jumps |
| --- | --- | --- | --- | --- |
| Armrest Liberation Front | Scrap skiff, Ore crawler | Both 1–7 | Both 1–5 | Skiff 1–5, crawler 6–10 |
| Unflinching Dominion | Bastion picket, Lancer interceptor | Both 8–15 | Picket 6–10, interceptor 11–15 | Picket 6–10, interceptor 11–15 |
| Omnigrasp Holdings | Static wisp, Corsair cutter | Wisp 1–7, cutter 8–15 | Wisp 6–10, cutter 11–15 | Wisp 6–10, cutter 11–15 |
| The Long Table | Cinder moth | 1–7 | 1–5 | 1–5 |

These are eligible jumps for ordinary battles. The seed picks the encounters. This splits Arc between the Dominion and Omnigrasp and draws on all five current families. The Long Table can appear before the fork. Reserving one faction for each of the three lanes would leave a fourth without a lane and would require changing which enemies can appear there.

Keep the Scrapper tender and Act 2 Corsair support frigate as drone specialists for now (D50, T216). Leave the Pyre carrier elite alone during the first balance test. Keep the Wooden frigate, station guards, bosses, event fights and repair or jammer support ships as they are. In particular, a station or event using the same enemy ID as an ordinary encounter should retain its own rules.

## Which routes could show all four?

Act 1, beta seeds 1–1,000 on `f49f9fa`. These counts describe the current map with the proposed identities attached. No factions or new bonuses were enabled.

| Enemies reskinned | Maps offering all four somewhere | Maps with all four on one possible route |
| --- | ---: | ---: |
| Scrap skiff, Lancer interceptor, Static wisp, Cinder moth | 652 | 480 |
| Add Ore crawler, Bastion picket and Corsair cutter | 871 | 826 |
| Also include Scrapper tender and Pyre carrier | 980 | 950 |

A route is a connected path to a station. For each seed, call `createRun(betaRun, seed)`. Start with an empty set at the start node. Follow every connection, adding only the faction of a battle node’s `encounter` to that branch’s set. Keep different sets separate when paths merge. Count a map once if any path reaches the station with four. Ignore survival, fuel and player preferences. The Corsair support frigate only appears in Act 2. A route can miss factions even when all four are available.

For a T273 replay, take the first connection at every jump on seed 1. Check Ore crawler at 1-0, Cinder moth at 2-0, Static wisp at 5-0 and Bastion picket at 11-0. The expected factions are Armrest, Long Table, Omnigrasp and Dominion in that order. Also check that a fight against the same template outside the map draw keeps its original behaviour.

The bonuses below are first drafts. Test the Long Table especially carefully. The Cinder moth’s direct hit is already at the proposed minimum, so extra Overheat comes without a reduction in direct damage. With no other effects or further hits, two heat stacks deal 3 damage over time and three stacks deal 6 ([Overheat](../design/combat.md#overheat)). Including the initial hit, that takes an isolated hit on bare hull from 4 to 7. No bonus has been simulated yet.

## Factions

### Armrest Liberation Front

- Status: Proposed
- Backstory: On a nine-hour shuttle, two strangers both wanted the middle armrest. That was forty years ago. There is now a fleet, a flag and a bitter split over the left one.
- Bonus: Momentum. Their guns reload 10% faster for every 10 seconds the fight lasts, up to 40%.
- What you can do: End it early by putting energy into guns from the start, or keep a burst such as a stored Plasma shot. Slow, Brownout and Stun offset the speed. A slow, defensive ship should expect the late fight to hurt.
- Ship style: Junker hulls patched with other people's plating, cloth banners, megaphones at the bow and a padded armrest bolted along the spine.
- Example fleet: Strongly Worded Letter (light), Elbow Room (line), Minutes of the Last Meeting (heavy).

![Armrest Liberation Front: light, line and heavy](../design/pictures/t272-fleet-armrest.png)

> **Owner comment:** _none yet_

### Unflinching Dominion

- Status: Proposed
- Backstory: Grand Marshal Brannoc, the Tallest Man Ever Measured By His Own Staff, conquered three moons after one of them failed to laugh. Every ship wears his medals. Do not mention the chin.
- Bonus: Parade armour. They have 1 plating until half hull. Then the armour comes off and their guns reload 25% faster.
- What you can do: Hit hard, since plating barely touches big shots. Save stored energy and consumables for the second half, and move energy to shields when the tantrum starts.
- Ship style: Two enormous chest plates and a cleft chin in front, a needle of a hull behind, a crown, a dress plume and rows of medals.
- Example fleet: Very Big Boy (light), Absolutely Not Compensating (line), The Marshal's Own Chin (heavy).

![Unflinching Dominion: light, line and heavy](../design/pictures/t272-fleet-dominion.png)

> **Owner comment:** _none yet_

### Omnigrasp Holdings

- Status: Proposed
- Backstory: They bought their home world and now rent it back to themselves. War is filed under customer acquisition. Every ship is a department, and every department has a target.
- Bonus: Itemised damage. Each of their shots that reaches your hull charges you 2 credits, up to 14 a fight. They take only what you have.
- What you can do: A shot stopped by shields or dodged costs nothing. Kill them before the bill mounts, or spend your credits at a shop first: an empty account pays nothing.
- Ship style: Square freighters stacked with other people's containers, grabbing arms and a price ticker along the flanks. The biggest stacks its containers into a quarterly growth chart.
- Example fleet: Convenience Fee (light), Terms and Conditions (line), Quarterly Results (heavy).

![Omnigrasp Holdings: light, line and heavy](../design/pictures/t272-fleet-omnigrasp.png)

> **Owner comment:** _none yet_

### The Long Table

- Status: Proposed
- Backstory: The galaxy's most refined civilisation has 11,000 words for seasoning and one for you: the second course. They would never blow you up. It ruins the texture.
- Bonus: Low and slow. Each of their shots that gets past your shields adds 1 Overheat. Those shots deal 1 less damage, to a minimum of 1.
- What you can do: Keep a shield point up and no Overheat lands. Cold Snap, Emergency vent and Heat reclamator deal with the stacks that do.
- Ship style: Copper saucers under a silver cloche, a saucepan handle for a tail, forks for guns and a great deal of steam.
- Example fleet: Amuse-Bouche (light), Second Helping (line), The Main Course (heavy).

![The Long Table: light, line and heavy](../design/pictures/t272-fleet-table.png)

> **Owner comment:** _none yet_
