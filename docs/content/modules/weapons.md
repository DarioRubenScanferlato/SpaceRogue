# Weapons

Proposed weapons. [Modules](README.md) covers the fields and the mechanics these assume.

Five weapons are starting modules. The others are found or bought later. Starting energy weapons aim for 1 damage per second against unarmoured hull, including Overheat.

## Plasma weapons (T156, T245)

Planned for beta. A Plasma weapon stores the energy you give it until its own store is full. You decide when to fire. Release early to catch an exposed core, or wait for more charge and a harder hit. The energy stored at release determines damage. Each weapon adds its own effect.

The existing Plasma thrower still fires automatically. Its name alone does not give it this mechanic.

## Weapon comparison

The first non-starter weapons at a glance. Damage per second (DPS) is the average, before shields, evasion and plating.

| Weapon | Kind | Damage × shots | Cooldown | DPS | Energy per second | Ammo per second | Cells | Cost |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Twin pulse | Energy, multicast | 2 × 2 (× 3 at cap) | 3 s | 1.33 (2 at cap) | 3 | 0 | 3 | 24 |
| Slug cannon | Kinetic, conditional | 6 (9 below half) × 1 | 4 s | 1.5 (2.25 below half) | 0 | 0.25 | 4 | 28 |
| Flechette rack | Kinetic, multicast, conditional | 1 (2 unshielded) × 4 | 4 s | 1 (2 unshielded) | 0 | 0.25 | 3 | 24 |
| Plasma thrower | Energy, Overheat | 1 + Overheat 1 | 3 s | 0.67 against an unshielded target alone | 2 | 0 | 3 | 24 |
| Spike driver | Kinetic, piercing | 4 × 1 | 4 s | 1, through shields | 0 | 0.25 | 4 | 26 |
| Disruptor | Energy, breaker | 3 × 1 | 3 s | 1 (2 against shields) | 2 | 0 | 3 | 22 |
| Cascade beam | Energy, ramp | 1 rising to 5 | 3 s | 1.33 over 30 s, 1.67 at full ramp | 2 | 0 | 4 | 26 |

### Pulse laser

- Status: In game
- Review: Approved
- Rarity: Common
- Cost: Not sold; comes with a starting ship
- Trade-off: Small and quick-firing, but weak against plating. Ship space against energy.
- Type: Weapon (energy)
- Starter: Yes
- Stats: See [starting weapons](../starting-modules.md#weapons).

> **Owner comment:** _none yet_

### Ion cannon

- Status: In game
- Review: Approved
- Rarity: Common
- Cost: Not sold; comes with a starting ship
- Trade-off: The middle weapon in size and damage per hit. Ship space against energy.
- Type: Weapon (energy)
- Starter: Yes
- Stats: See [starting weapons](../starting-modules.md#weapons).

> **Owner comment:** _none yet_

### Rail driver

- Status: In game
- Review: Approved
- Rarity: Common
- Cost: Not sold; comes with a starting ship
- Trade-off: The biggest hits, but the longest shape. Big hits ignore most plating but waste damage on nearly dead targets. Ship space against energy.
- Type: Weapon (energy)
- Starter: Yes
- Stats: See [starting weapons](../starting-modules.md#weapons).

> **Owner comment:** _none yet_

### Twin pulse

- Status: In game
- Review: Approved
- Rarity: Common
- Cost: 24 credits
- Trade-off: More damage than any starting weapon and a bonus shot when energy is full, but the highest energy drain of any weapon here, which the reactor pays for in fuel.
- Type: Weapon (energy, multicast, conditional)
- Starter: No
- Shape: `## / #.` (3 cells)
- Stats: 2 shots of 2 damage a volley. Cooldown 3 seconds. 9 energy a volley. If stored energy is at the cap when the volley fires, it fires 3 shots for the same energy. DPS 1.33, or 2 at the cap. 3 energy a second.

> **Owner comment:** _none yet_

### Slug cannon

- Status: In game
- Review: Approved
- Rarity: Common
- Cost: 28 credits
- Trade-off: High damage and no energy, but every shot costs ammo, which costs credits and takes cargo space that fuel could use.
- Type: Weapon (kinetic, conditional)
- Starter: No
- Shape: `### / #..` (4 cells)
- Stats: 6 damage. Cooldown 4 seconds. 1 ammo a shot. 3 more damage while the target's hull is below half. DPS 1.5, or 2.25 below half. 0.25 ammo a second, about 8 ammo in a 30-second battle.

> **Owner comment:** _none yet_

### Flechette rack

- Status: In game
- Review: Approved
- Rarity: Common
- Cost: 24 credits
- Trade-off: Strong against unshielded targets and good for per-shot bonuses, but weak against plating and shields, and it uses ammo from cargo.
- Type: Weapon (kinetic, multicast, conditional)
- Starter: No
- Shape: `###` (3 cells)
- Stats: 4 shots of 1 damage a volley. Cooldown 4 seconds. 1 ammo a volley. Each shot deals 1 more damage while the target has no shield points. DPS 1, or 2 against an unshielded target. 0.25 ammo a second.

> **Owner comment:** _none yet_

### Plasma thrower

- Status: In game
- Review: Approved
- Rarity: Common
- Cost: 24 credits
- Trade-off: Shields can block the delayed half of the damage from an isolated shot.
- Type: Weapon (energy, Overheat)
- Starter: No
- Shape: `.# / ##` (3 cells)
- Stats: 1 damage and Overheat 1 a shot. Cooldown 3 seconds. 6 energy a shot. DPS 0.67 against an unshielded target with no other stacks. 2 energy a second.

> **Owner comment:** _none yet_

### Spike driver

- Status: In game
- Review: Approved
- Rarity: Uncommon
- Cost: 26 credits
- Trade-off: Goes straight through shields, but no better than a starting weapon against an unshielded target, and it uses ammo from cargo.
- Type: Weapon (kinetic, piercing)
- Starter: No
- Shape: `#.. / ###` (4 cells)
- Stats: 4 piercing damage. Cooldown 4 seconds. 1 ammo a shot. DPS 1, all of it to hull. 0.25 ammo a second.

> **Owner comment:** _none yet_

### Disruptor

- Status: In game
- Review: Approved
- Rarity: Uncommon
- Cost: 22 credits
- Trade-off: Strips shields fast, but is only a starting-grade weapon against hull, so it is worth its energy and cells only against shielded enemies.
- Type: Weapon (energy, breaker)
- Starter: No
- Shape: `###` (3 cells)
- Stats: 3 breaker damage. Cooldown 3 seconds. 6 energy a shot. When a shot empties the target's shields, their restoring pauses for 5 seconds. DPS 1 against hull, 2 against shields. 2 energy a second.

> **Owner comment:** _none yet_

### Cascade beam

- Status: In game
- Review: Approved
- Rarity: Rare
- Cost: 26 credits
- Trade-off: Gets stronger the longer it fires without a break, so it rewards keeping energy for it; cutting its power to feed a shield or thruster resets it. It also takes 4 cells.
- Type: Weapon (energy, ramp)
- Starter: No
- Shape: `##. / .##` (4 cells)
- Stats: First shot 1 damage, then 1 more damage each shot, up to 5. Cooldown 3 seconds. 6 energy a shot. Resets as described under "Ramp". DPS 1.33 averaged over a 30-second battle, 1.67 at full ramp. 2 energy a second.

> **Owner comment:** _none yet_

## Build proposals

Written to combine with each other: see [archetypes](../../design/archetypes.md). The numbers are not simulated.

### Ward hammer

- Status: In game
- Review: Approved
- Rarity: Uncommon
- Cost: 30 credits
- Trade-off: Hits as hard as your shields are full, so it needs shield cells and the energy to restore them, which the reactor pays for in fuel.
- Type: Weapon (energy, conditional)
- Starter: No
- Shape: `## / ##` (4 cells)
- Archetype: Bulwark
- Stats: 2 damage, plus 1 for each shield point you hold when it hits, at most 6 more. Cooldown 4 seconds. 8 energy a shot. DPS 0.5 with no shields, 1.75 with 5 points. 2 energy a second.

> **Owner comment:** _none yet_

### Needle laser

- Status: In game
- Review: Approved
- Rarity: Common
- Cost: 18 credits
- Trade-off: Fits a spare cell and ignores plating's worst, but each shot is tiny: credits and energy for little damage unless other modules boost it.
- Type: Weapon (energy)
- Starter: No
- Shape: `#` (1 cell)
- Archetype: Small frame, Rapid fire
- Stats: 1 damage. Cooldown 1.5 seconds. 2.25 energy a shot. DPS 0.67. 1.5 energy a second.

> **Owner comment:** _none yet_

### Siege lance

- Status: In game
- Review: Approved
- Rarity: Uncommon
- Cost: 32 credits
- Trade-off: The biggest single hit, but it takes 5 cells, waits 9 seconds, and wastes damage on a nearly dead enemy.
- Type: Weapon (energy)
- Starter: No
- Shape: `#### / #...` (5 cells)
- Archetype: Heavy hitter, Large frame
- Stats: 14 damage. Cooldown 9 seconds. 18 energy a shot. DPS 1.56. 2 energy a second.

> **Owner comment:** _none yet_

### Tar launcher

- Status: In game
- Review: Approved
- Rarity: Uncommon
- Version: Beta
- Cost: 24 credits
- Trade-off: Slows the enemy's weapons, but does little damage and every shot costs ammo and the cargo space it takes.
- Type: Weapon (kinetic)
- Starter: No
- Shape: `###` (3 cells)
- Archetype: Lockdown
- Stats: 2 damage, and Slow on a random enemy module for 5 seconds. Cooldown 4 seconds. 1 ammo a shot. DPS 0.5. 0.25 ammo a second.

> **Owner comment:** _none yet_

### Arc net

- Status: In game
- Review: Approved
- Rarity: Rare
- Version: Beta
- Cost: 28 credits
- Trade-off: Stops an enemy weapon for a moment, but deals almost no damage for its energy and 3 cells.
- Type: Weapon (energy)
- Starter: No
- Shape: `## / .#` (3 cells)
- Archetype: Lockdown
- Stats: 1 damage, and Stun on a random enemy module for 2 seconds. Cooldown 7 seconds. 10.5 energy a shot. DPS 0.14. 1.5 energy a second.

> **Owner comment:** _none yet_

### Leech beam

- Status: In game
- Review: Approved
- Rarity: Rare
- Version: Beta
- Cost: 26 credits
- Trade-off: Starves the enemy's reactor, so it saves hull in a long fight, at a low damage for its cells and energy.
- Type: Weapon (energy)
- Starter: No
- Shape: `###` (3 cells)
- Archetype: Lockdown
- Stats: 3 damage, and Brownout of 1 energy a second for 6 seconds. Cooldown 8 seconds. 12 energy a shot. DPS 0.38. 1.5 energy a second.

> **Owner comment:** _none yet_

### Painter laser

- Status: In game
- Review: Approved
- Rarity: Uncommon
- Version: Beta
- Cost: 22 credits
- Trade-off: Makes every other hit count for more, but is nearly useless as the only weapon: energy and cells that only pay off beside damage.
- Type: Weapon (energy)
- Starter: No
- Shape: `##` (2 cells)
- Archetype: Expose
- Stats: 1 damage, and Vulnerable for 6 seconds. Cooldown 3 seconds. 6 energy a shot. DPS 0.33. 2 energy a second.

> **Owner comment:** _none yet_

### Flash boiler

- Status: In game
- Review: Approved
- Rarity: Rare
- Cost: 28 credits
- Trade-off: Strong on a target with Overheat and weak otherwise, so it needs a second Overheat module's cells and energy.
- Type: Weapon (energy, conditional)
- Starter: No
- Shape: `###` (3 cells)
- Archetype: Overheat
- Stats: 2 damage, plus 2 for each Overheat stack on the target, at most 6 more. Cooldown 5 seconds. 10 energy a shot. DPS 0.4, or 1.6 against 3 stacks. 2 energy a second.

> **Owner comment:** _none yet_

## Starting weapon proposals (T111)

### Ember needle

- Status: In game
- Review: Approved
- Rarity: Common
- Cost: Not sold. Starting weapon.
- Trade-off: Deals most of its damage after a delay. A shield can prevent Overheat, so pairing it with a shield breaker costs grid space and power.
- Type: Weapon (energy, Overheat)
- Starter: Yes
- Shape: `###` (3 cells)
- Stats: 1 direct damage and 2 Overheat every 4 seconds for 10 energy. An unshielded hit deals 1 immediately, then 2 and 1 over the next two seconds.

> **Owner comment:** _none yet_

### Split beam

- Status: In game
- Review: Approved
- Rarity: Common
- Cost: Not sold. Starting weapon.
- Trade-off: Saves grid space for a second weapon. Plating reduces each hit separately, so a fight against armour can cost extra fuel and hull.
- Type: Weapon (energy, multicast)
- Starter: Yes
- Shape: `##` (2 cells)
- Stats: Two shots of 2 damage every 4 seconds for 10 energy.

> **Owner comment:** _none yet_

### Redline lance

- Status: Proposed
- Review: Rejected
- Rating: 1
- Rarity: Rare
- Cost: 28 credits
- Trade-off: Spend stored energy and take Overheat to fire before a dangerous volley. With no other heat sources, a single stack wears off before the next shot.
- Type: Weapon (energy)
- Starter: No
- Shape: `###` (3 cells)
- Stats: 5 damage every 4 seconds for 8 energy. Its built-in overclock fires every 3 seconds for 9 energy and adds 1 Overheat to your own hull per shot. At full power over 12 seconds, normal mode fires 3 times for 15 damage and 24 energy. Overclock fires 4 times for 20 damage and 36 energy and adds 4 separate stacks over that span (T47).

> **Owner comment:** _none yet_

## Review batch 01

### Quench gun

- Status: Proposed
- Batch: 01
- Rarity: Rare
- Cost: 26 credits
- Trade-off: Cash out heat for an immediate knockout or leave the gun unpowered to let a large stack burn. A shield can absorb the whole cash-out.
- Type: Weapon (energy)
- Starter: No
- Shape: `## / #.` (3 cells)
- Archetype: Overheat
- Stats: 4 damage every 4 seconds for 8 energy. On a hit, consume up to 3 enemy Overheat before damage. Add 2 direct damage per stack consumed.

> **Owner comment:** _none yet_

### Last word

- Status: Proposed
- Batch: 01
- Rarity: Uncommon
- Cost: 24 credits
- Trade-off: Leave cargo room by carrying one round for a burst or buy more ammo for sustained fire. A faster gun can spend that last round first.
- Type: Weapon (kinetic)
- Starter: No
- Shape: `###` (3 cells)
- Archetype: Ammo
- Stats: 5 damage every 5 seconds for 1 ammo. The last round in the hold deals 12 instead. No energy cost.

> **Owner comment:** _none yet_

### Counterbattery

- Status: Proposed
- Batch: 01
- Rarity: Rare
- Cost: 29 credits
- Trade-off: Split reactor output between this gun and shields. Against slow artillery, waiting for another hit can cost more hull than the bonus saves.
- Type: Weapon (energy)
- Starter: No
- Shape: `### / .#.` (4 cells)
- Archetype: Bulwark
- Stats: 6 damage every 6 seconds for 12 energy. Each enemy volley that hits a shield adds 2 damage to the next shot, up to 6 extra. Firing resets the bonus even on a miss.

> **Owner comment:** _none yet_

### Forked spark

- Status: Proposed
- Batch: 01
- Rarity: Uncommon
- Cost: 23 credits
- Trade-off: Time a low-cost volley against a nearly empty shield. Plating blunts both hits and a larger gun may break the shield first.
- Type: Weapon (energy)
- Starter: No
- Shape: `##` (2 cells)
- Archetype: Rapid fire
- Stats: Two hits of 1 every 2 seconds for 4 energy. If the first hit removes the last shield point, the second deals 4 instead. Resolve evasion separately.

> **Owner comment:** _none yet_

## Review batch 05

### Clearway gun

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 05
- Rarity: Common
- Cost: 18 credits
- Trade-off: Leave a cell vacant to divert energy to shields. A full grid needs twice the power per shot.
- Type: Weapon
- Starter: No
- Shape: `##`
- Archetype: Ammo
- Stats: Deals 3 damage every 3 seconds for 4 energy and 1 ammo. Costs only 2 energy if the first cell beyond either short end is an empty deck cell.

> **Owner comment:** _none yet_

### Crossdeck rifle

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 05
- Rarity: Rare
- Cost: 36 credits
- Trade-off: Spend a gap and ammo for burst damage. Filling the gap conserves ammunition for another weapon.
- Type: Weapon
- Starter: No
- Shape: `# / #`
- Archetype: Heavy hitter
- Stats: Deals 5 damage every 5 seconds for 9 energy. If a separate installed weapon sits across exactly one empty cell in line with either end, fire a second hit for 3 damage and 1 ammo. Skip that hit if empty.

> **Owner comment:** _none yet_

### Negative space

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 05
- Rarity: Unique
- Cost: Reward only
- Trade-off: Leave a connected channel unbuilt for a heavy strike or fill it with shields and storage. The energy bill stays the same.
- Type: Weapon
- Starter: No
- Shape: `## / #.`
- Archetype: Large frame
- Stats: Every 6 seconds spend 10 energy to deal 4 damage. If the missing corner is an empty deck cell, flood outward through edge-connected empty cells. Each cell including the corner adds 1 damage, up to 6 extra. Outside space never counts.

> **Owner comment:** _none yet_

## Review batch 07

### Hot riveter

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 07
- Rarity: Common
- Cost: 16 credits
- Trade-off: A spare cell buys a small gun. A scarce reactor edge buys a fire starter for the same power.
- Type: Weapon
- Starter: No
- Shape: `#` (1 cell)
- Stats: Deals 2 damage every 3 s for 3 energy. Touch a reactor to add 2 Overheat.

> **Owner comment:** _none yet_

### Broadside

- Status: Proposed
- Review: Approved
- Rating: 2
- Batch: 07
- Rarity: Rare
- Cost: 28 credits
- Trade-off: Line up guns to save ammo, or break the row to fit a larger reactor.
- Type: Weapon
- Starter: No
- Shape: `##` (2 cells)
- Stats: Fires one 3-damage shell every 4 s for 1 ammo. Fire one extra shell at no cost per other weapon sharing a row with it.

> **Owner comment:** _none yet_

### Backdraft

- Status: In game
- Review: Approved
- Rating: 3
- Batch: 07
- Rarity: Legendary
- Cost: 38 credits
- Trade-off: Make space for exhaust beside the cannon to burn hull. Running the thruster for evasion competes for firing power.
- Type: Weapon
- Starter: No
- Shape: `###` (3 cells)
- Stats: Deals 6 damage every 5 s for 10 energy. Touch a thruster to add 4 Overheat.

> **Owner comment:** _none yet_

### Last gun

- Status: In game
- Review: Approved
- Rating: 5
- Batch: 07
- Rarity: Unique
- Cost: 52 credits
- Trade-off: Clear four cells and pack your other guns for a heavy shot. Packed guns take cargo and a stun silences the entire ship.
- Type: Weapon
- Starter: No
- Shape: `## / ##` (4 cells)
- Stats: Deals 8 damage every 6 s for 15 energy. Double the damage if this is the only weapon on the deck.

> **Owner comment:** _none yet_

## Review batch 09

### Fork lightning

- Status: Proposed
- Batch: 09
- Rarity: Uncommon
- Cost: 28 credits
- Trade-off: Clear escorts without splitting fire, at a higher energy cost against a lone hull.
- Type: Weapon
- Starter: No
- Shape: `##` (2 cells)
- Stats: Fire for 3 damage every 5 seconds using 9 energy. If a drone is present, also deal 3 to the oldest drone.

> **Owner comment:** _none yet_

### Breach pin

- Status: Proposed
- Batch: 09
- Rarity: Common
- Cost: 19 credits
- Trade-off: Spend ammo on the opening shield or hold fire by targeting a drone until the shield drops.
- Type: Weapon
- Starter: No
- Shape: `##` (2 cells)
- Stats: Fire for 2 damage every 4 seconds using 1 ammo. Deal 5 instead against an unshielded target.

> **Owner comment:** _none yet_

### Backdraft cannon

- Status: Proposed
- Batch: 09
- Rarity: Rare
- Cost: 34 credits
- Trade-off: Trade cooling time and hull for cheap heavy hits.
- Type: Weapon
- Starter: No
- Shape: `###` (3 cells)
- Stats: Fire for 6 damage every 5 seconds using 8 energy. Add 1 Overheat to your own ship each time.

> **Owner comment:** _none yet_

### Grudge battery

- Status: Proposed
- Batch: 09
- Rarity: Rare
- Cost: 36 credits
- Trade-off: Spend energy on shields to survive a long windup or charge early for a smaller hit.
- Type: Weapon
- Starter: No
- Shape: `## / #.` (3 cells)
- Stats: Fire for 4 damage every 6 seconds using 10 energy. Each enemy volley since the previous shot adds 2 damage, up to 8 extra.

> **Owner comment:** _none yet_

### Tin snips

- Status: Proposed
- Batch: 09
- Rarity: Uncommon
- Cost: 24 credits
- Trade-off: Open shields cheaply but reserve power and deck space for a finisher.
- Type: Weapon
- Starter: No
- Shape: `##` (2 cells)
- Stats: Fire two shots every 4 seconds for 6 energy total. Each removes 2 shield points or deals 1 hull damage. Excess shield damage is lost.

> **Owner comment:** _none yet_

## Review batch 10

### Anvil mortar

- Status: Proposed
- Review: Approved
- Rating: 3
- Batch: 10
- Rarity: Uncommon
- Cost: 30 credits
- Trade-off: Hit harder in long fights after a weak opening.
- Type: Weapon
- Starter: No
- Shape: `##` (2 cells)
- Stats: Fire every 6 seconds using 8 energy for 2 damage, rising by 2 after each volley.

> **Owner comment:** _none yet_

### Echo barrel

- Status: Proposed
- Review: Approved
- Rating: 4
- Batch: 10
- Rarity: Rare
- Cost: 40 credits
- Trade-off: Double your best volley and pay its ammo twice.
- Type: Weapon
- Starter: No
- Shape: `##` (2 cells)
- Stats: Charge for 8 seconds using 10 energy, then repeat the last volley another weapon fired.

> **Owner comment:** _none yet_

### Blood lance

- Status: Proposed
- Review: Approved
- Rating: 4
- Batch: 10
- Rarity: Rare
- Cost: 42 credits
- Trade-off: Heal through combat at a high power cost.
- Type: Weapon
- Starter: No
- Shape: `###` (3 cells)
- Stats: Fire for 4 damage every 6 seconds using 14 energy. Hull damage it deals repairs 1 hull.

> **Owner comment:** _none yet_

#### Before revision T293

> - Status: Proposed
> - Review: Approved
> - Rating: 4
> - Batch: 10
> - Rarity: Rare
> - Cost: 42 credits
> - Trade-off: Heal through combat at a high power cost.
> - Type: Weapon
> - Starter: No
> - Shape: `###` (3 cells)
> - Stats: Fire for 4 damage every 6 seconds using 14 energy. Hull damage it deals repairs 1 hull, up to 6 a fight.
>
> > **Owner comment:** remove restriction of 6

### Plasma spark

- Status: In game
- Rarity: Common
- Cost: Not sold; comes with some starting ships
- Trade-off: Choose when to fire and how much to spend, at the price of having to watch it.
- Type: Weapon (energy, released by hand)
- Starter: Yes
- Shape: `##` (2 cells)
- Stats: A full store of 10 energy deals 4 damage. Fills in 4 seconds. Release from 4 energy.

> **Owner comment:** _none yet_

### Plasma lance

- Status: In game
- Rarity: Common
- Cost: 28 credits
- Trade-off: One heavy hit loses least to plating, but waiting for it leaves the enemy free.
- Type: Weapon (energy, released by hand)
- Starter: No
- Shape: `###` (3 cells)
- Stats: A full store of 16 energy deals 10 damage. Fills in 8 seconds.

> **Owner comment:** _none yet_

### Plasma scatter

- Status: In game
- Rarity: Common
- Cost: 26 credits
- Trade-off: Many small hits strip shields, and each one is blunted by plating.
- Type: Weapon (energy, released by hand)
- Starter: No
- Shape: `## / .#` (3 cells)
- Stats: A full store of 16 energy fires 4 shots of 2 damage, one per 4 stored. Fills in 6 seconds.

> **Owner comment:** _none yet_

### Plasma scorcher

- Status: In game
- Rarity: Common
- Cost: 26 credits
- Trade-off: Release early to keep Overheat running, or wait for one larger burn.
- Type: Weapon (energy, released by hand)
- Starter: No
- Shape: `#. / ##` (3 cells)
- Stats: A full store of 12 energy deals 4 damage and Overheat 2, scaled by what is stored. Fills in 6 seconds.

> **Owner comment:** _none yet_
