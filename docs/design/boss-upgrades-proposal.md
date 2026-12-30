# Permanent boss upgrades: how A and B combine (proposal)

Status: **superseded.** The owner does not want boss rewards with significant drawbacks and gave six perks instead of the table below (D60), offered beside the modules (D61). T262 built them: see [edge rewards](edge-rewards.md#station-upgrades-t262). This page is kept as the record of what was proposed.

## Recommendation: structure gives B, equipment gives A

Each station reward grows a component and installs a module on it.

- **The module (A, built).** Its ability lasts while it is installed. Selling or packing it removes the barrels, armour plates or nozzles.
- **The component (B, proposed).** A small perk that lasts for the run, because the structure and paint stay on the ship.

What you see then matches what you have. Each perk has a cost, so the three choices still compete.

| Reward | Component | Permanent perk | Its cost | Picked twice |
| --- | --- | --- | --- | --- |
| Outrigger battery | Gun mounts | Every weapon recharges 8% faster | 10 less cargo | 15% faster, 20 less cargo |
| Keel bunker | Armoured wings | 6% evasion without energy | Reactors burn fuel 10% faster | 12% evasion, 20% faster burn |
| Vane reactor | Drive assembly | Each jump costs 1 less fuel | 3 less maximum hull | Reactors burn fuel 20% slower, 6 less hull |

Notes on the numbers:

- Jumps cost 1 or 2 fuel and never less than 1. The drive perk therefore saves about 8 fuel over a 16-jump act. A second copy of it would do nothing, so the second pick improves combat fuel use.
- Evasion keeps its 60% cap.
- A faster recharge is used instead of extra damage per shot, which would favour fast and multishot guns.
- Perks survive moving, packing and selling the module. Skipping gives nothing.
- The port's hull refit gives cells only, with no perk.

## Other ways to combine them

- **Perk on a repeat only.** The first pick is A alone. A second matching pick also gives the perk. It rewards specialising and adds less power, but most runs would never see B.
- **One or the other.** Each station offers the three modules and the three perks, and you pick one of six. It keeps power as it is today, at the cost of a busier reward screen.

## What needs tuning before approval becomes numbers

- A perk on top of the module makes every station reward stronger, in the acts T235 is balancing. Compare both picks against today's rewards with `npm run sim -- --campaign`. The pilot there only takes the Keel bunker, so it needs a policy for each of the six pairs first.
- Faster recharge changes shot timing against exposed cores. Check it on the timing report.
- Faster recharge and free evasion are new effect types. The cargo, fuel, jump and hull costs use existing ones.

None of these figures has been simulated.
