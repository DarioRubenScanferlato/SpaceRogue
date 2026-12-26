# Enemies

Proposed enemies, fought at battle nodes. Entries follow the [proposal format](README.md#proposal-format).

Besides the common fields, each enemy lists its act, its challenge level, its hull health, its modules and the rewards for beating it.

Enemies are not sold, so each entry's cost is "Not sold". Every number is a first guess for playtesting. The first act ends with a separate boss encounter.

## Assumed mechanics

Shared mechanics, such as shields, evasion, plating, Overheat, piercing and drones, are defined once in [modules](modules/README.md#assumed-mechanics). These apply to enemies only:

**Reactor and energy.** Enemies have a reactor and energy (the owner's rule, D27), so anything that limits energy limits theirs. Proposed, not decided: its reactor makes exactly what all its modules can use unless its entry says otherwise, it needs no fuel, ammo or drone units, and it makes no allocation choices. Its weapons charge over their cooldowns, starting uncharged, like the player's. In T93 the guns share a reactor with one second of reserve. See [combat](../design/combat.md). Weapon kinds (energy, kinetic) only matter for how a shot interacts with defences.

**Behaviour.** Some enemies change when their hull first falls below half, as their entry says.

**Rewards.** The player gets the listed rewards only for winning. Fuel, ammo and trade goods that don't fit in cargo space are lost. A module or item reward is offered, and the player can turn it down.

**Challenge levels.** Level 1 is weak, level 2 is standard, level 3 is an elite. In act 1 the challenge rating is the level; higher ratings, up to 10, are for acts 2 and 3. A fight's place on the map says which rating it has.

## Balance targets

These targets are first guesses that the owner hasn't confirmed:

- A starting ship beats a level-1 enemy in about 15 to 25 seconds and loses about 3 to 6 hull.
- A level-2 enemy costs a starting ship about 8 to 12 hull.
- A level-3 elite needs one or two upgrades to beat safely.

How the numbers were checked: a rough simulation of each fight, 200 seeds each, with a starting ship carrying one starting weapon, no shields and no thrusters. It assumes the weapon always has energy, which holds for one starting weapon on a 3-energy reactor. It uses the mechanics in [modules](modules/README.md#assumed-mechanics). Results are rounded. A 20-second fight with one starting weapon spends about 20 energy, which costs 1 to 2 fuel of reactor burn.

**Upgrades may not fit.** The elite entries name upgrades without checking grid space. Across the 27 starting loadouts, with modules moved and rotated freely, a Slug cannon fits on the Bulwark in 12, and a Slug cannon with a Deflector screen in 2. On the Pathfinder the counts are 23 and 17. On the Hauler both fit every time. Removing or selling a starting module makes more room.

The table covers the enemies that aren't in the game yet. Those that are have their numbers in [enemies in game](enemies-in-game.md).

| Enemy | Level | Hull | Defences | Enemy DPS | Fight time, one starting weapon | Hull lost |
| --- | --- | --- | --- | --- | --- | --- |
| Scrapper tender | 2 | 26 | None | 0.33, then 0.5 | 27 to 32 s | 9 to 12 |

## Level 1

### Scrap skiff

- Status: In game
- Review: Approved
- Cost: Not sold
- Trade-off: A short, safe fight: a few hull and a little reactor fuel, for credits and fuel.
- Act: 1
- Challenge level: 1 (weak)
- Challenge rating: 1 of 10
- Shields: None
- Behaviour: None. The baseline enemy.
- Builds (T162 pilot, not yet reviewed): each encounter draws one from the run seed. Standard as listed; heavy has about 1.125 times the hull and hits half again as hard, half again as slowly; light has 0.875 times the hull and fires two half-strength rivets.
- Numbers: see [enemies in game](enemies-in-game.md).

> **Owner comment:** _none yet_

### Static wisp

- Status: In game
- Review: Approved
- Cost: Not sold
- Trade-off: Its small shield makes a fight a little longer, so more reactor fuel and hull, for ammo that only pays off with a kinetic weapon.
- Act: 1
- Challenge level: 1 (weak)
- Challenge rating: 1 of 10
- Behaviour: Paired pulses drain stored energy on hull contact.
- Numbers: see [enemies in game](enemies-in-game.md).

> **Owner comment:** _none yet_

### Cinder moth

- Status: In game
- Review: Approved
- Cost: Not sold
- Trade-off: Overheat damage lands after its shots, so a slow kill costs more hull than the shots suggest. Pays in credits and fuel.
- Act: 1
- Challenge level: 1 (weak)
- Challenge rating: 1 of 10
- Behaviour: None. Teaches Overheat early.
- Numbers: see [enemies in game](enemies-in-game.md).

> **Owner comment:** _none yet_

### Ore crawler

- Status: In game
- Review: Approved
- Cost: Not sold
- Trade-off: Plating makes small, fast hits weak, so the fight runs longer and burns more fuel. The reward is ore, which takes cargo space until a shop buys it.
- Act: 1
- Challenge level: 1 (weak)
- Challenge rating: 1 of 10
- Behaviour: The mining laser exposes the core after firing.
- Numbers: see [enemies in game](enemies-in-game.md).

> **Owner comment:** Ok but we need to balance out the challenge ratings since we will have 3 Acts in the beta version

## Level 2

### Corsair cutter

- Status: In game
- Review: Approved
- Cost: Not sold
- Trade-off: A long fight through shields that costs hull and reactor fuel, for good credits and ammo.
- Act: 1
- Challenge level: 2 (standard)
- Challenge rating: 2 of 10
- Behaviour: The twin guns accelerate below half hull.
- Numbers: see [enemies in game](enemies-in-game.md).

> **Owner comment:** Ok but we need to balance out the challenge ratings since we will have 3 Acts in the beta version

### Corsair support frigate

- Status: In game
- Review: Approved
- Cost: Not sold
- Trade-off: Destroying the Strike drone buys time, but the light gun keeps firing while the port charges its next launch.
- Act: 2
- Behaviour: One Strike port with two units and a light gun. No shield. D50 limits this pilot to the Corsair faction pending Act 2 fleet comparisons.
- Controls: [Drone targeting](../design/combat.md#drone-targeting-t82).

> **Owner comment:** Try that variant in one faction first. Give its drone the same two base hull as ours. Shooting it buys time but leaves the frigate firing. Simulate it against Act 2 fleets before widening its availability.

### Lancer interceptor

- Status: In game
- Review: Approved
- Cost: Not sold
- Trade-off: Evasion drags the fight out, burning reactor fuel, and its piercing shots make player shields useless. Pays credits and fuel.
- Act: 1
- Challenge level: 2 (standard)
- Challenge rating: 2 of 10
- Behaviour: A slow piercing shot gives time to power thrusters.
- Numbers: see [enemies in game](enemies-in-game.md).

> **Owner comment:** _none yet_

### Scrapper tender

- Status: Proposed
- Review: Approved
- Cost: Not sold
- Trade-off: The most hull to chew through at this level, so it costs hull and reactor fuel, but pays back the most fuel and a chance at a module.
- Act: 1
- Challenge level: 2 (standard)
- Challenge rating: 2 of 10
- Hull: 26
- Shields: None
- Modules: Two tow drones (kinetic): each 1 damage, cooldown 6 seconds, firing 3 seconds apart. 0.33 DPS together.
- Behaviour: When its hull first falls below half, it launches a third tow drone (0.5 DPS together).
- Rewards: 10 credits, 8 fuel. 30%: a later-tier drone port.
- Expected fight: 27 to 32 seconds; the player loses 9 to 12 hull.

> **Owner comment:** Implement only when we have added drone mechanics functionality. Ok but we need to balance out the challenge ratings since we will have 3 Acts in the beta version

### Bastion picket

- Status: In game
- Review: Approved
- Cost: Not sold
- Trade-off: A shield wall that turns the fight into a long drain on fuel and hull unless the player carries breaker or piercing weapons. Pays the most credits at this level.
- Act: 1
- Challenge level: 2 (standard)
- Challenge rating: 2 of 10
- Behaviour: Drops shields after firing. Time shots for the open core.
- Numbers: see [enemies in game](enemies-in-game.md).

> **Owner comment:** Ok but we need to balance out the challenge ratings since we will have 3 Acts in the beta version

## Level 3

### Wooden frigate

- Status: In game
- Cost: Not sold
- Trade-off: A thick wooden hull makes a long fight that costs much hull and reactor fuel, unless the player brought Overheat. Pays credits, fuel and a module.
- Act: 1
- Challenge level: 3 (elite)
- Challenge rating: 3 of 10
- Behaviour: Flammable: Overheat deals double damage to it. When its hull first falls below half, the crew panics and the catapult's cooldown drops to 4 seconds.
- Numbers: see [enemies in game](enemies-in-game.md).

> **Owner comment:** Change it to Wooden frigate for comical effect, and modify the stats accordingly

### Pyre carrier

- Status: In game
- Review: Approved
- Cost: Not sold
- Trade-off: Overheat punishes a ship without shields, so the player must spend credits and grid cells on a shield or Overheat defence. Pays credits, ammo and an item.
- Act: 1
- Challenge level: 3 (elite)
- Challenge rating: 3 of 10
- Behaviour: When its hull first falls below half, the launcher fires 2 firebombs a volley.
- Numbers: see [enemies in game](enemies-in-game.md).

> **Owner comment:** Ok but we need to balance out the challenge ratings since we will have 3 Acts in the beta version

## Act 1 boss

### Dreadnought

- Status: In game
- Cost: Not sold
- Trade-off: Divert power to survive the siege battery or charge weapons to exploit the opening after it fires.
- Behaviour: At half hull the ship drops its shields and switches to a thermal lance that heats both ships.
- Numbers: [Dreadnought](enemies-in-game.md#dreadnought).

> **Owner comment:** _none yet_
