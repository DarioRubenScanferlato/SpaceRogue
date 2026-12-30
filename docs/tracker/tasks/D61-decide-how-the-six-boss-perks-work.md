---
id: D61
title: Decide how the six boss perks work
epic: E6
kind: decision
status: done
depends_on: [D60]
version: beta
---

## Question

In D60 you gave six perks to try "for the non-modules", with no significant drawbacks:

1. 6% evasion without energy
2. Weapons have +15% crit chance
3. Apply 1 Overheat when you consume 1 fuel
4. Gain 1 hull for every 25 credits gained
5. Reactor starts with +4 energy and produces +1 energy/s
6. Gain 1 shield whenever you take damage

Before T262 can build them:

- **How are they offered?** (A) as separate rewards: each station shows the three modules and three of these perks, and you pick one. (B) each of the three hull hardware rewards comes with one of these perks on top of its module.
- **Crit:** what does a critical hit do?
- **Overheat:** on whom, and per whose fuel?
- **Credits:** does money from selling count?
- **Reactor:** one reactor or all of them?
- **Shield:** what if the ship has no shield?

## Suggested answer

**A.** The three perks are drawn with the run seed, never one you already have. A perk pick grows a visible component and colours the ship like a module reward does, without a module or new cells. Skip stays.

- A critical hit deals double damage. Your weapons only.
- Each unit of fuel your reactors burn in a fight puts 1 Overheat on the enemy ship you are firing at.
- Credits from fights and events count, up to full hull. Selling does not, or buying and selling would farm repairs.
- Your first installed reactor gets the bonus, at no extra fuel.
- Each time an enemy shot damages your hull, gain 1 shield point, even without a shield module. Hold at most 3 of these.

## Decision

- you should still have 3 reward option, which are either special module sor the ship upgrade
- crit does double damage
- overheat on the enemy, based on player fuel
- money from selling counts
- one reactor
- even without shield modules the bonus applies
