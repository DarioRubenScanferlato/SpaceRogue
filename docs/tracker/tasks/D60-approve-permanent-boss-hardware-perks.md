---
id: D60
title: Approve permanent perks for boss hull hardware
epic: E6
kind: decision
status: done
depends_on: [D59]
version: beta
---

## Question

D59 asked for a combination of A and B, with a proposal before anything new. A is built (T258): each station reward grows hardware on the hull and installs its module, which you can sell. Should the hardware also give a perk that lasts for the run, as below?

| Reward | Hardware | Permanent perk | Its cost | Picked twice |
| --- | --- | --- | --- | --- |
| Outrigger battery | Gun mounts | Weapons recharge 8% faster | 10 less cargo | 15% faster, 20 less cargo |
| Keel bunker | Armoured wings | 6% evasion without energy | Reactors burn fuel 10% faster | 12% evasion, 20% faster burn |
| Vane reactor | Drive assembly | Each jump costs 1 less fuel | 3 less maximum hull | Reactors burn fuel 20% slower, 6 less hull |

None of these figures has been simulated. [The proposal](../../design/boss-upgrades-proposal.md) has the notes and two alternatives: give the perk only on a second matching pick, or offer three modules and three perks and pick one of six.

## Suggested answer

Approve the table as trial numbers. The perk stays with the hardware you can see, and each one has a cost, so the three rewards still compete. T262 would simulate them before you play.

## Decision

I don't like boss rewards having such significant drawbacks. You can try with these bonuses for the non-modules:
- 6% evasion without energy
- weapons have +15% crit chance
- Apply 1 overheat when you consume 1 fuel
- Gain 1 HP for every 25 gold gained
- Reactor starts with +4 energy and produces +1 e/s
- Gain 1 shield whenever you take damage
