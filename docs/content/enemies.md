# Enemies

Proposed enemies, fought at battle nodes. Entries follow the [proposal format](README.md#proposal-format).

Besides the common fields, each enemy lists its act, its challenge level, its hull health, its modules and the rewards for beating it.

Enemies are not sold, so each entry's cost is "Not sold". Every number is a first guess for playtesting. All ten are for the first act. There is no boss here.

## Assumed mechanics

Shared mechanics, such as shields, evasion, plating, burn, piercing and drones, are defined once in [modules](modules.md#assumed-mechanics). These apply to enemies only:

**Enemies run on timers.** Enemy modules need no energy, fuel or ammo and are always on. An enemy has no reactor and makes no allocation choices. Its weapons fire on their cooldowns, starting one cooldown into the battle, like the player's. Weapon kinds (energy, kinetic) only matter for how a shot interacts with defences.

**Behaviour.** Some enemies change when their hull first falls below half, as their entry says.

**Rewards.** The player gets the listed rewards only for winning. Fuel, ammo and trade goods that don't fit in cargo space are lost. A module or item reward is offered, and the player can turn it down.

**Challenge levels.** Level 1 is weak, level 2 is standard, level 3 is an elite. The map decides where each level appears; that is not settled.

## Balance targets

These targets are first guesses that the owner hasn't confirmed:

- A starting ship beats a level-1 enemy in about 15 to 25 seconds and loses about 3 to 6 hull.
- A level-2 enemy costs a starting ship about 8 to 12 hull.
- A level-3 elite needs one or two upgrades to beat safely.

How the numbers were checked: a rough simulation of each fight, 200 seeds each, with a starting ship carrying one starting weapon, no shields and no thrusters. It assumes the weapon always has energy, which holds for one starting weapon on a 3-energy reactor. It uses the mechanics in [modules](modules.md#assumed-mechanics). Results are rounded. A 20-second fight with one starting weapon spends about 20 energy, which costs 1 to 2 fuel of reactor burn.

**Upgrades may not fit.** The elite entries name upgrades without checking grid space. Across the 27 starting loadouts, a Slug cannon fits on the Bulwark in 7, and a Slug cannon with a Deflector screen in 1. On the Pathfinder the counts are 15 and 11. On the Hauler both fit every time. Rearranging at a port doesn't change these counts, which already try every position without rotating modules.

| Enemy | Level | Hull | Defences | Enemy DPS | Fight time, one starting weapon | Hull lost |
| --- | --- | --- | --- | --- | --- | --- |
| Scrap skiff | 1 | 16 | None | 0.25 | 16 to 20 s | 2 to 4 |
| Static wisp | 1 | 12 | Shields 2 | 0.33 | 15 to 16 s | 4 to 5 |
| Cinder moth | 1 | 14 | None | 0.44 with burn | 15 to 16 s | 3 to 4 |
| Ore crawler | 1 | 16 | Plating 1 | 0.3 | 20 to 24 s | 3 to 6 |
| Corsair cutter | 2 | 24 | Shields 3 | 0.33 | 30 to 32 s | 8 to 10 |
| Lancer interceptor | 2 | 18 | Evasion 20% | 0.4, piercing | 22 to 29 s | 8 to 10 |
| Scrapper tender | 2 | 26 | None | 0.33, then 0.5 | 27 to 32 s | 9 to 12 |
| Bastion picket | 2 | 16 | Shields 6 | 0.33 | 27 to 32 s | 8 to 10 |
| Warden frigate | 3 | 34 | Shields 4, plating 1 | 0.5, then 0.67 | Lost (see entry) | Lost |
| Pyre carrier | 3 | 30 | Shields 3 | 0.7 with burn, then 1.4 | Lost (see entry) | Lost |

## Level 1

### Scrap skiff

- Status: Proposed
- Cost: Not sold
- Trade-off: A short, safe fight: a few hull and a little reactor fuel, for credits and fuel.
- Act: 1
- Challenge level: 1 (weak)
- Hull: 16
- Shields: None
- Modules: Rivet gun (kinetic): 2 damage, cooldown 8 seconds, 0.25 DPS.
- Behaviour: None. The baseline enemy.
- Rewards: 8 credits, 3 fuel.
- Expected fight: 16 to 20 seconds; the player loses 2 to 4 hull.

> **Owner comment:** _none yet_

### Static wisp

- Status: Proposed
- Cost: Not sold
- Trade-off: Its small shield makes a fight a little longer, so more reactor fuel and hull, for ammo that only pays off with a kinetic weapon.
- Act: 1
- Challenge level: 1 (weak)
- Hull: 12
- Shields: 2 points, restores 1 every 10 seconds.
- Modules: Arc emitter (energy): 1 damage, cooldown 3 seconds, 0.33 DPS.
- Behaviour: An unmanned drone. Teaches shields early.
- Rewards: 6 credits, 4 ammo.
- Expected fight: 15 to 16 seconds; the player loses 4 to 5 hull.

> **Owner comment:** _none yet_

### Cinder moth

- Status: Proposed
- Cost: Not sold
- Trade-off: Burn damage lands after its shots, so a slow kill costs more hull than the shots suggest. Pays in credits and fuel.
- Act: 1
- Challenge level: 1 (weak)
- Hull: 14
- Shields: None
- Modules: Ember spitter (burn): 1 damage and burn 1, cooldown 9 seconds. About 0.44 DPS counting burn.
- Behaviour: None. Teaches burn early.
- Rewards: 7 credits, 3 fuel.
- Expected fight: 15 to 16 seconds; the player loses 3 to 4 hull.

> **Owner comment:** _none yet_

### Ore crawler

- Status: Proposed
- Cost: Not sold
- Trade-off: Plating makes small, fast hits weak, so the fight runs longer and burns more fuel. The reward is ore, which takes cargo space until a shop buys it.
- Act: 1
- Challenge level: 1 (weak)
- Hull: 16
- Shields: None. Plating 1.
- Modules: Mining laser (energy): 3 damage, cooldown 10 seconds, 0.3 DPS.
- Behaviour: None. Teaches plating early: the Ion cannon does best here.
- Rewards: 6 credits, 6 ore (trade goods).
- Expected fight: 20 to 24 seconds; the player loses 3 to 6 hull.

> **Owner comment:** _none yet_

## Level 2

### Corsair cutter

- Status: Proposed
- Cost: Not sold
- Trade-off: A long fight through shields that costs hull and reactor fuel, for good credits and ammo.
- Act: 1
- Challenge level: 2 (standard)
- Hull: 24
- Shields: 3 points, restores 1 every 8 seconds.
- Modules: Twin autogun (kinetic, multicast): 2 shots of 1 damage, cooldown 6 seconds, 0.33 DPS.
- Behaviour: None. Its many small hits make it weak against plating and flicker shields.
- Rewards: 14 credits, 6 ammo.
- Expected fight: 30 to 32 seconds; the player loses 8 to 10 hull.

> **Owner comment:** _none yet_

### Lancer interceptor

- Status: Proposed
- Cost: Not sold
- Trade-off: Evasion drags the fight out, burning reactor fuel, and its piercing shots make player shields useless. Pays credits and fuel.
- Act: 1
- Challenge level: 2 (standard)
- Hull: 18
- Shields: None. Evasion 20%.
- Modules: Needle lance (energy, piercing): 2 damage, cooldown 5 seconds, 0.4 DPS.
- Behaviour: None. Counters shields; evasion and plating still help against it.
- Rewards: 12 credits, 4 fuel.
- Expected fight: 22 to 29 seconds, varying with misses; the player loses 8 to 10 hull. A Rail driver misses most painfully here.

> **Owner comment:** _none yet_

### Scrapper tender

- Status: Proposed
- Cost: Not sold
- Trade-off: The most hull to chew through at this level, so it costs hull and reactor fuel, but pays back the most fuel and a chance at a module.
- Act: 1
- Challenge level: 2 (standard)
- Hull: 26
- Shields: None
- Modules: Two tow drones (kinetic): each 1 damage, cooldown 6 seconds, firing 3 seconds apart. 0.33 DPS together.
- Behaviour: When its hull first falls below half, it launches a third tow drone (0.5 DPS together).
- Rewards: 10 credits, 8 fuel. 30%: a later-tier drone port.
- Expected fight: 27 to 32 seconds; the player loses 9 to 12 hull.

> **Owner comment:** _none yet_

### Bastion picket

- Status: Proposed
- Cost: Not sold
- Trade-off: A shield wall that turns the fight into a long burn of fuel and hull unless the player carries breaker or piercing weapons. Pays the most credits at this level.
- Act: 1
- Challenge level: 2 (standard)
- Hull: 16
- Shields: 6 points, restores 1 every 5 seconds.
- Modules: Pulse emitter (energy): 2 damage, cooldown 6 seconds, 0.33 DPS.
- Behaviour: None. Rewards the Disruptor, Spike driver and other shield answers.
- Rewards: 15 credits, 3 fuel.
- Expected fight: 27 to 32 seconds; the player loses 8 to 10 hull. Big hits (Rail driver) waste less damage on its restored points.

> **Owner comment:** _none yet_

## Level 3

### Warden frigate

- Status: Proposed
- Cost: Not sold
- Trade-off: Shields and plating make it a long fight that costs much hull and reactor fuel, so the player must spend credits on upgrades first. Pays credits, fuel and a module.
- Act: 1
- Challenge level: 3 (elite)
- Hull: 34
- Shields: 4 points, restores 1 every 6 seconds. Plating 1.
- Modules: Siege slugger (kinetic): 4 damage, cooldown 8 seconds, 0.5 DPS.
- Behaviour: When its hull first falls below half, the cooldown drops to 6 seconds (0.67 DPS).
- Rewards: 25 credits, 6 fuel, and a choice of 2 later-tier modules.
- Expected fight: A starting ship with one starting weapon loses, after 32 to 48 seconds. A Bulwark with a Rail driver can scrape a win with about 2 hull left. With a Pulse laser plus a Slug cannon: about 20 seconds and 8 hull. Adding a Deflector screen: about 6 hull. Pulse laser, Twin pulse and Deflector screen: about 30 seconds and 9 hull.

> **Owner comment:** _none yet_

### Pyre carrier

- Status: Proposed
- Cost: Not sold
- Trade-off: Burn punishes a ship without shields, so the player must spend credits and grid cells on a shield or burn defence. Pays credits, ammo and an item.
- Act: 1
- Challenge level: 3 (elite)
- Hull: 30
- Shields: 3 points, restores 1 every 8 seconds.
- Modules: Firebomb launcher (burn): 1 damage and burn 2, cooldown 10 seconds. 0.7 DPS counting burn.
- Behaviour: When its hull first falls below half, the launcher fires 2 firebombs a volley (1.4 DPS counting burn).
- Rewards: 22 credits, 8 ammo, and 1 random item.
- Expected fight: A starting ship with one starting weapon loses, after 30 to 34 seconds; a Bulwark can scrape a win with about 2 hull left. With a Pulse laser plus a Slug cannon: about 15 seconds and 10 hull. Adding a Deflector screen, which blocks most of the burn: about 4 hull.

> **Owner comment:** _none yet_
