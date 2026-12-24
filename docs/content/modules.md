# Modules

Proposed modules of every type: thrusters, reactor, weapons, shields, cargo bay, utilities and drone ports. The starting modules in the game are listed in [starting-modules.md](starting-modules.md). Entries follow the [proposal format](README.md#proposal-format).

Besides the common fields, each module lists its type, its tier (starting or later), its shape and its stats.

Later-tier modules aim to be 1.3 to 2 times as effective as starting ones, and to cost more ship space, energy, fuel, ammo or credits. Every number is a first guess for playtesting. Shapes use the notation of [starting-modules.md](starting-modules.md): `#` is a cell, `.` is empty, rows are separated by `/`.

## Assumed mechanics

The proposals in this file, and in [items](items.md), [events](events.md) and [enemies](enemies.md), rely on these mechanics. None of them is in the game yet. Those marked "owner's rule" are decided and recorded in [combat](../design/combat.md), with the questions they leave open. Each of the others can be accepted or rejected on its own.

**Powered modules.** The player decides which modules get energy, and can change that during a battle. A module that needs energy works only while powered. The exact allocation controls are not settled; these proposals only assume on and off.

**Energy per action.** A weapon pays its energy when it fires. A shield pays its energy when it restores a point. Both take it from the stored energy of the reactor they are assigned to. If stored energy is short, the module waits until it can pay. This matches the starting weapons.

**Upkeep.** Some modules drain a steady amount of energy per second while powered, such as thrusters and drone ports. If stored energy runs out, upkeep modules stop working until it recovers.

**Energy per fuel.** Not a new rule, but a way to compare reactors. The reactor burns fuel only while it produces energy, and it idles at the cap. So the fuel a battle costs is roughly the energy spent, divided by the reactor's energy per fuel (energy per second times seconds per fuel). Upkeep and fast-firing weapons cost fuel this way.

**Several reactors (owner's rule).** A ship can install more than one reactor, and each module is assigned to only one. The proposals assume each reactor keeps its own stored energy, cap and battle-start energy, so one reactor's spare energy can't power another's modules. Each burns its own fuel while it runs.

**Weapon charge (owner's rule).** A weapon generally starts a battle uncharged, charges over its cooldown and fires at full charge, so its first shot comes one full cooldown in. If two shots land at the same moment, the player's shot resolves first.

**Kinetic weapons and ammo.** A kinetic weapon pays ammo per shot (or per volley) from cargo, and no energy. Without ammo it does not fire. One unit of ammo takes one unit of cargo space, like fuel.

**Multicast.** A weapon fires several shots in one volley. The listed energy or ammo cost is per volley. Each shot is resolved on its own: it can miss, and plating and per-shot bonuses apply to each.

**Ramp.** A weapon's damage grows by a set amount after each shot, up to a maximum. The bonus resets at the start of every battle, and whenever the weapon is ready to fire but can't (unpowered, or short of energy or ammo). A miss does not reset it.

**Conditional bonus.** A weapon deals extra damage while a condition holds when the shot lands. Conditions used here: the target has no shield points; the target's hull is below half its maximum; your stored energy is at the cap when the volley fires.

**Shields.** A shield module holds shield points, up to its cap. Shield points start each battle full. A hit removes shield points first, one per point of damage; the rest of the hit goes to the hull. While powered and below its cap, a shield restores one point every few seconds, paying energy for each point. Shield modules add their caps together; each restores on its own timer.

**Evasion.** A chance for each incoming shot to miss, rolled with the run's seeded generator. Thrusters and some drones give evasion. Evasion from several sources adds up, to at most 60%. Burn damage can't miss.

**Plating.** Reduces the damage of each shot that reaches the hull by a set amount, to a minimum of 1. It does not reduce burn damage. Plating punishes many small hits and barely touches big ones.

**Burn.** A burn shot adds burn stacks to the target. Each stack deals 1 hull damage every 2 seconds, three times (3 damage over 6 seconds), then expires. Stacks run side by side. Shields stop new stacks: a burn shot adds none if the target still has shield points after the shot's own damage. Stacks already on the hull ignore shields, plating and evasion. Burn on either ship stops when the battle ends.

**Piercing.** A piercing shot skips shields and goes straight to the hull. Evasion and plating still apply.

**Breaker.** A breaker shot deals double damage to shield points. Once the shields are empty, the rest of the shot hits the hull at its normal damage. Example: a 3-damage breaker shot against 2 shield points spends 1 damage to remove both points, and the other 2 damage hits the hull.

**Drones (owner's rule).** Launching a drone costs a drone unit, which is not ammo. A drone can be targeted and destroyed, and its port can then launch another for an energy cost. Drones can attack, heal or give other bonuses.

**Drone details.** A port launches its drone when the battle starts, if it is powered then, or else when it is first powered. Without a drone unit it doesn't launch. A launched drone acts on its own timer while its port is powered and paying upkeep. Drone shots can miss and are affected by shields and plating like weapon shots.

**Jump discount.** Some modules lower the fuel cost of each jump. A jump always costs at least 1 fuel.

**Escape.** A new player action, besides energy allocation. This conflicts with AGENTS.md, which gives the player energy allocation as the only control in combat. A module with an escape charge fills it while powered. When the charge is full, the player can leave the battle. Leaving gives no rewards and keeps the damage taken.

**Maximum hull.** The ship's hull can't be repaired above its maximum. Some modules and items raise or lower the maximum. Raising it also adds the same amount of current hull; lowering it cuts current hull if it is above the new maximum.

**Trade goods.** Cargo with no use on board, such as ore. One unit takes one unit of cargo space. Shops buy it, at 2 credits a unit unless an entry says otherwise. AGENTS.md lists trade goods as cargo, but no rule for them exists yet.

**Restricted cargo bays.** A bay marked "fuel only" or "ammo only" adds capacity that only that resource can use.

## Thrusters

Thrusters have no starting module. They either dodge shots in battle (evasion) or save fuel on jumps (jump discount).

### Vector jets

- Status: Proposed
- Cost: 16 credits
- Trade-off: Evasion costs a steady energy drain, which the reactor pays for in fuel, and 2 grid cells.
- Type: Thrusters
- Tier: Later
- Shape: `##` (2 cells)
- Stats: 25% evasion while powered. Upkeep 0.3 energy a second.

> **Owner comment:** _none yet_

### Combat thrusters

- Status: Proposed
- Cost: 30 credits
- Trade-off: Strong evasion, but the upkeep competes with weapons for energy and burns fuel, and it takes 4 grid cells.
- Type: Thrusters
- Tier: Later
- Shape: `## / ##` (4 cells)
- Stats: 40% evasion while powered. Upkeep 0.7 energy a second.

> **Owner comment:** _none yet_

### Drift fins

- Status: Proposed
- Cost: 10 credits
- Trade-off: Small, free evasion that still takes a grid cell and credits that could buy fuel.
- Type: Thrusters
- Tier: Later
- Shape: `#` (1 cell)
- Stats: 10% evasion. Needs no power.

> **Owner comment:** _none yet_

### Cruise drive

- Status: Proposed
- Cost: 22 credits
- Trade-off: Saves fuel on every jump, but does nothing in battle and takes 3 grid cells a weapon or shield could use.
- Type: Thrusters
- Tier: Later
- Shape: `###` (3 cells)
- Stats: Each jump costs 1 less fuel. Needs no power.

> **Owner comment:** _none yet_

### Long-haul drive

- Status: Proposed
- Cost: 34 credits
- Trade-off: Saves the most fuel on jumps, but takes 6 grid cells and many credits, and does nothing in battle.
- Type: Thrusters
- Tier: Later
- Shape: `### / ###` (6 cells)
- Stats: Each jump costs 2 less fuel. Needs no power.

> **Owner comment:** _none yet_

### Afterburner

- Status: Proposed
- Cost: 14 credits
- Trade-off: High evasion at the start of a battle, paid in fuel every battle whether it helps or not.
- Type: Thrusters
- Tier: Later
- Shape: `# / #` (2 cells)
- Stats: 50% evasion for the first 8 seconds of each battle, none after. Burns 1 fuel when each battle starts. Needs no power.

> **Owner comment:** _none yet_

### Fuel-injected thrusters

- Status: Proposed
- Cost: 22 credits
- Trade-off: Evasion that costs no energy, but burns fuel directly for as long as it is powered.
- Type: Thrusters
- Tier: Later
- Shape: `## / #.` (3 cells)
- Stats: 30% evasion while powered. Burns 1 fuel every 8 seconds of combat while powered. No energy upkeep.

> **Owner comment:** _none yet_

### Escape burner

- Status: Proposed
- Cost: 20 credits
- Trade-off: A way out of a losing battle, paid in energy during the fight and in the rewards given up. It saves hull at the cost of credits and fuel.
- Type: Thrusters
- Tier: Later
- Shape: `.#. / ###` (4 cells)
- Stats: 10% evasion while powered. Escape charge fills in 15 seconds while powered. Upkeep 1 energy a second.

> **Owner comment:** _none yet_

### Strike thrusters

- Status: Proposed
- Cost: 24 credits
- Trade-off: Every weapon fires sooner, which shortens fights and saves hull, but it takes 3 grid cells and an energy upkeep.
- Type: Thrusters
- Tier: Later
- Shape: `#. / ##` (3 cells)
- Stats: If powered when a battle starts, every weapon starts with its cooldown half done. 10% evasion while powered. Upkeep 0.3 energy a second.

> **Owner comment:** _none yet_

### Feint jets

- Status: Proposed
- Cost: 26 credits
- Trade-off: Turns dodged shots into damage, but the upkeep competes with weapons for energy and the shape is awkward to fit.
- Type: Thrusters
- Tier: Later
- Shape: `.## / ##.` (4 cells)
- Stats: 20% evasion while powered. After an enemy shot misses, your next weapon shot deals 2 more damage. Upkeep 0.3 energy a second.

> **Owner comment:** _none yet_

## Reactors

Three reactors are starting modules. The other seven are found or bought later. Every starting reactor makes 3 energy a second; later ones make more, burn less fuel, or bend a rule.

### Fission core

- Status: In game
- Cost: Not sold; comes with a starting ship
- Trade-off: The middle reactor: moderate battle-start energy, cap and fuel burn. Energy against fuel.
- Type: Reactor
- Tier: Starting
- Stats: See [starting reactors](starting-modules.md#reactors).

> **Owner comment:** _none yet_

### Lean burner

- Status: In game
- Cost: Not sold; comes with a starting ship
- Trade-off: Burns the least fuel, but has the smallest cap and battle-start energy. Fuel against energy.
- Type: Reactor
- Tier: Starting
- Stats: See [starting reactors](starting-modules.md#reactors).

> **Owner comment:** _none yet_

### Surge core

- Status: In game
- Cost: Not sold; comes with a starting ship
- Trade-off: The biggest cap and battle-start energy, but it burns fuel fastest and has an awkward shape. Energy against fuel and ship space.
- Type: Reactor
- Tier: Starting
- Stats: See [starting reactors](starting-modules.md#reactors).

> **Owner comment:** _none yet_

### Twin-loop core

- Status: Proposed
- Cost: 30 credits
- Trade-off: 50% more output than a starting reactor, for 5 grid cells and a slightly faster fuel burn.
- Type: Reactor
- Tier: Later
- Shape: `### / ##.` (5 cells)
- Stats: 4.5 energy a second. Cap 14. Battle-start energy 7. Burns 1 fuel every 4 seconds (18 energy per fuel).

> **Owner comment:** _none yet_

### Breeder core

- Status: Proposed
- Cost: 32 credits
- Trade-off: Over twice the energy per fuel of a Fission core, but only a little more output, and it costs 5 cells and many credits.
- Type: Reactor
- Tier: Later
- Shape: `##. / ###` (5 cells)
- Stats: 3.5 energy a second. Cap 12. Battle-start energy 6. Burns 1 fuel every 10 seconds (35 energy per fuel).

> **Owner comment:** _none yet_

### Blast core

- Status: Proposed
- Cost: 34 credits
- Trade-off: Twice the output of a starting reactor, but it drinks fuel and starts battles low on energy. Energy against fuel and ship space.
- Type: Reactor
- Tier: Later
- Shape: `### / ###` (6 cells)
- Stats: 6 energy a second. Cap 12. Battle-start energy 4. Burns 1 fuel every 2 seconds (12 energy per fuel).

> **Owner comment:** _none yet_

### Ember cell

- Status: Proposed
- Cost: 15 credits
- Trade-off: A small second reactor. It adds output cheaply, but at poor energy per fuel, and takes grid cells.
- Type: Reactor
- Tier: Later
- Shape: `##` (2 cells)
- Stats: 1.5 energy a second. Cap 4. Battle-start energy 2. Burns 1 fuel every 8 seconds (12 energy per fuel). Meant to run beside another reactor (see "Several reactors").

> **Owner comment:** _none yet_

### Scrap furnace

- Status: Proposed
- Cost: 26 credits
- Trade-off: Burns ammo instead of fuel. Both cost the same and share cargo space, but kinetic weapons want the same ammo. This conflicts with AGENTS.md, where the reactor turns fuel into energy.
- Type: Reactor
- Tier: Later
- Shape: `## / ##` (4 cells)
- Stats: 4 energy a second. Cap 12. Battle-start energy 6. Burns 1 ammo every 4 seconds (16 energy per ammo). Burns no fuel.

> **Owner comment:** _none yet_

### Deep-well core

- Status: Proposed
- Cost: 30 credits
- Trade-off: A huge energy store for an opening burst, but modest output, 6 grid cells, and a fast fuel burn while it refills.
- Type: Reactor
- Tier: Later
- Shape: `.##. / ####` (6 cells)
- Stats: 3.5 energy a second. Cap 28. Battle-start energy 20. Burns 1 fuel every 4 seconds (14 energy per fuel).

> **Owner comment:** _none yet_

### Overdrive core

- Status: Proposed
- Cost: 28 credits
- Trade-off: High output and good energy per fuel, paid for in hull health every battle.
- Type: Reactor
- Tier: Later
- Shape: `### / #..` (4 cells)
- Stats: 5 energy a second. Cap 14. Battle-start energy 8. Burns 1 fuel every 5 seconds (25 energy per fuel). Deals 1 damage to your own hull every 15 seconds while it produces energy.

> **Owner comment:** _none yet_

## Weapons

Three weapons are starting modules. The other seven are found or bought later. Every starting weapon is an energy weapon doing 1 damage a second.

Later weapons at a glance. Damage per second (DPS) is the average, before shields, evasion and plating.

| Weapon | Kind | Damage × shots | Cooldown | DPS | Energy per second | Ammo per second | Cells | Cost |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Twin pulse | Energy, multicast | 2 × 2 (× 3 at cap) | 3 s | 1.33 (2 at cap) | 1.33 | 0 | 3 | 24 |
| Slug cannon | Kinetic, conditional | 6 (9 below half) × 1 | 4 s | 1.5 (2.25 below half) | 0 | 0.25 | 4 | 28 |
| Flechette rack | Kinetic, multicast, conditional | 1 (2 unshielded) × 4 | 4 s | 1 (2 unshielded) | 0 | 0.25 | 3 | 24 |
| Plasma thrower | Energy, burn | 1 + burn 1 | 3 s | 1.33 (0.33 direct + 1 burn) | 1 | 0 | 3 | 24 |
| Spike driver | Kinetic, piercing | 4 × 1 | 4 s | 1, through shields | 0 | 0.25 | 4 | 26 |
| Disruptor | Energy, breaker | 3 × 1 | 3 s | 1 (2 against shields) | 1 | 0 | 3 | 22 |
| Cascade beam | Energy, ramp | 1 rising to 5 | 3 s | 1.33 over 30 s, 1.67 at full ramp | 1 | 0 | 4 | 26 |

### Pulse laser

- Status: In game
- Cost: Not sold; comes with a starting ship
- Trade-off: Small and quick-firing, but the most energy a second of the starting weapons. Ship space against energy.
- Type: Weapon (energy)
- Tier: Starting
- Stats: See [starting weapons](starting-modules.md#weapons).

> **Owner comment:** _none yet_

### Ion cannon

- Status: In game
- Cost: Not sold; comes with a starting ship
- Trade-off: The middle weapon in size, hit size and energy a second. Ship space against energy.
- Type: Weapon (energy)
- Tier: Starting
- Stats: See [starting weapons](starting-modules.md#weapons).

> **Owner comment:** _none yet_

### Rail driver

- Status: In game
- Cost: Not sold; comes with a starting ship
- Trade-off: The least energy a second and the biggest hits, but the longest shape. Big hits ignore most plating but waste damage on nearly dead targets. Ship space against energy.
- Type: Weapon (energy)
- Tier: Starting
- Stats: See [starting weapons](starting-modules.md#weapons).

> **Owner comment:** _none yet_

### Twin pulse

- Status: Proposed
- Cost: 24 credits
- Trade-off: More damage than any starting weapon and a bonus shot when energy is full, but the highest energy drain of any weapon here, which the reactor pays for in fuel.
- Type: Weapon (energy, multicast, conditional)
- Tier: Later
- Shape: `## / #.` (3 cells)
- Stats: 2 shots of 2 damage a volley. Cooldown 3 seconds. 4 energy a volley. If stored energy is at the cap when the volley fires, it fires 3 shots for the same energy. DPS 1.33, or 2 at the cap. 1.33 energy a second.

> **Owner comment:** _none yet_

### Slug cannon

- Status: Proposed
- Cost: 28 credits
- Trade-off: High damage and no energy, but every shot costs ammo, which costs credits and takes cargo space that fuel could use.
- Type: Weapon (kinetic, conditional)
- Tier: Later
- Shape: `### / #..` (4 cells)
- Stats: 6 damage. Cooldown 4 seconds. 1 ammo a shot. 3 more damage while the target's hull is below half. DPS 1.5, or 2.25 below half. 0.25 ammo a second, about 8 ammo in a 30-second battle.

> **Owner comment:** _none yet_

### Flechette rack

- Status: Proposed
- Cost: 24 credits
- Trade-off: Strong against unshielded targets and good for per-shot bonuses, but weak against plating and shields, and it uses ammo from cargo.
- Type: Weapon (kinetic, multicast, conditional)
- Tier: Later
- Shape: `###` (3 cells)
- Stats: 4 shots of 1 damage a volley. Cooldown 4 seconds. 1 ammo a volley. Each shot deals 1 more damage while the target has no shield points. DPS 1, or 2 against an unshielded target. 0.25 ammo a second.

> **Owner comment:** _none yet_

### Plasma thrower

- Status: Proposed
- Cost: 24 credits
- Trade-off: Most of its damage arrives late as burn, and shields stop the burn, so it costs energy (and fuel) for damage that only pays off once shields are down.
- Type: Weapon (energy, burn)
- Tier: Later
- Shape: `.# / ##` (3 cells)
- Stats: 1 damage and burn 1 a shot. Cooldown 3 seconds. 3 energy a shot. DPS 1.33 once two stacks overlap: 0.33 direct and 1 from burn. 1 energy a second.

> **Owner comment:** _none yet_

### Spike driver

- Status: Proposed
- Cost: 26 credits
- Trade-off: Goes straight through shields, but no better than a starting weapon against an unshielded target, and it uses ammo from cargo.
- Type: Weapon (kinetic, piercing)
- Tier: Later
- Shape: `#.. / ###` (4 cells)
- Stats: 4 piercing damage. Cooldown 4 seconds. 1 ammo a shot. DPS 1, all of it to hull. 0.25 ammo a second.

> **Owner comment:** _none yet_

### Disruptor

- Status: Proposed
- Cost: 22 credits
- Trade-off: Strips shields fast, but is only a starting-grade weapon against hull, so it is worth its energy and cells only against shielded enemies.
- Type: Weapon (energy, breaker)
- Tier: Later
- Shape: `###` (3 cells)
- Stats: 3 breaker damage. Cooldown 3 seconds. 3 energy a shot. When a shot empties the target's shields, their restoring pauses for 5 seconds. DPS 1 against hull, 2 against shields. 1 energy a second.

> **Owner comment:** _none yet_

### Cascade beam

- Status: Proposed
- Cost: 26 credits
- Trade-off: Gets stronger the longer it fires without a break, so it rewards keeping energy for it; cutting its power to feed a shield or thruster resets it. It also takes 4 cells.
- Type: Weapon (energy, ramp)
- Tier: Later
- Shape: `##. / .##` (4 cells)
- Stats: First shot 1 damage, then 1 more damage each shot, up to 5. Cooldown 3 seconds. 3 energy a shot. Resets as described under "Ramp". DPS 1.33 averaged over a 30-second battle, 1.67 at full ramp. 1 energy a second.

> **Owner comment:** _none yet_

## Shields

Shields have no starting module. All values assume the rules under "Shields" above. "Restores 1 point every 10 s" means every 10 seconds while powered and below the cap.

### Deflector screen

- Status: Proposed
- Cost: 22 credits
- Trade-off: A basic shield. It absorbs about 5 damage in a 30-second battle, for 2 grid cells and energy that weapons could use.
- Type: Shield
- Tier: Later
- Shape: `##` (2 cells)
- Stats: Cap 2 points. Restores 1 point every 10 seconds. 2 energy a point.

> **Owner comment:** _none yet_

### Heavy screen

- Status: Proposed
- Cost: 32 credits
- Trade-off: A big shield pool for long fights, for 4 grid cells and many credits.
- Type: Shield
- Tier: Later
- Shape: `## / ##` (4 cells)
- Stats: Cap 5 points. Restores 1 point every 10 seconds. 2 energy a point.

> **Owner comment:** _none yet_

### Flicker screen

- Status: Proposed
- Cost: 28 credits
- Trade-off: Restores fast, so it blunts many small hits, but it holds only 1 point and its energy drain is high.
- Type: Shield
- Tier: Later
- Shape: `# / #` (2 cells)
- Stats: Cap 1 point. Restores 1 point every 4 seconds. 2 energy a point (up to 0.5 energy a second).

> **Owner comment:** _none yet_

### Mirror veil

- Status: Proposed
- Cost: 28 credits
- Trade-off: Hurts the attacker whenever it blocks a whole shot, but holds little and costs 3 grid cells.
- Type: Shield
- Tier: Later
- Shape: `###` (3 cells)
- Stats: Cap 2 points. Restores 1 point every 10 seconds. 2 energy a point. When it absorbs a whole shot, the attacker takes 1 hull damage that skips shields and plating.

> **Owner comment:** _none yet_

### Siphon screen

- Status: Proposed
- Cost: 26 credits
- Trade-off: Each point costs more energy to restore, but absorbed damage pays some energy back. It favours long, heavy fights and wastes energy in short ones.
- Type: Shield
- Tier: Later
- Shape: `## / .#` (3 cells)
- Stats: Cap 3 points. Restores 1 point every 10 seconds. 3 energy a point. Each point of damage it absorbs adds 1 stored energy.

> **Owner comment:** _none yet_

### Idle-charge screen

- Status: Proposed
- Cost: 24 credits
- Trade-off: Restores for free, but only while stored energy sits at the cap, which means holding back energy that weapons could spend.
- Type: Shield
- Tier: Later
- Shape: `# / # / #` (3 cells)
- Stats: Cap 3 points. Restores 1 point every 5 seconds, only while stored energy is at the cap. Costs no energy.

> **Owner comment:** _none yet_

### Fuel-fed barrier

- Status: Proposed
- Cost: 24 credits
- Trade-off: Uses fuel instead of energy, so it never starves the weapons, but every point restored brings the run closer to running dry.
- Type: Shield
- Tier: Later
- Shape: `### / #..` (4 cells)
- Stats: Cap 3 points. Restores 1 point every 6 seconds. 1 fuel per 2 points restored. Costs no energy.

> **Owner comment:** _none yet_

### Ablative shell

- Status: Proposed
- Cost: 22 credits
- Trade-off: A free buffer each battle with no energy cost, but it never restores during a battle and takes 5 grid cells.
- Type: Shield
- Tier: Later
- Shape: `### / ##.` (5 cells)
- Stats: Cap 6 points. Full at the start of each battle. Never restores during a battle. Needs no power.

> **Owner comment:** _none yet_

### Hardened screen

- Status: Proposed
- Cost: 30 credits
- Trade-off: Counters piercing and breaker weapons, but holds no more than a Deflector screen and costs twice the cells and more credits.
- Type: Shield
- Tier: Later
- Shape: `### / .#.` (4 cells)
- Stats: Cap 3 points. Restores 1 point every 10 seconds. 2 energy a point. Piercing shots don't skip it. Breaker shots deal normal damage to it.

> **Owner comment:** _none yet_

### Emergency bubble

- Status: Proposed
- Cost: 18 credits
- Trade-off: Cheap and small, but it acts once a battle, only after the hull is already half gone, and it grabs a lump of energy right when weapons need it.
- Type: Shield
- Tier: Later
- Shape: `##` (2 cells)
- Stats: Holds no points normally. Once per battle, when your hull first falls below half, it gains 5 shield points and pays 5 energy. If stored energy is short, it waits until it can pay. Never restores.

> **Owner comment:** _none yet_

## Cargo bays

Three cargo bays are starting modules. The other seven add capacity on top of the starting bay. The starting bays hold 15 to 22.5 cargo units a cell. A bay with more cells always holds more than a smaller one.

### Cargo pod

- Status: In game
- Cost: Not sold; comes with a starting ship
- Trade-off: The most capacity per cell, but the least capacity. Cargo space against ship space.
- Type: Cargo bay
- Tier: Starting
- Stats: See [starting cargo bays](starting-modules.md#cargo-bays).

> **Owner comment:** _none yet_

### Cargo hold

- Status: In game
- Cost: Not sold; comes with a starting ship
- Trade-off: The middle bay in capacity and cells. Cargo space against ship space.
- Type: Cargo bay
- Tier: Starting
- Stats: See [starting cargo bays](starting-modules.md#cargo-bays).

> **Owner comment:** _none yet_

### Cargo rack

- Status: In game
- Cost: Not sold; comes with a starting ship
- Trade-off: The most capacity, but the most cells and the least capacity per cell. Cargo space against ship space.
- Type: Cargo bay
- Tier: Starting
- Stats: See [starting cargo bays](starting-modules.md#cargo-bays).

> **Owner comment:** _none yet_

### Side pod

- Status: Proposed
- Cost: 16 credits
- Trade-off: Fits in one spare cell, but adds little room, and credits spent here don't buy the fuel or ammo to fill it.
- Type: Cargo bay
- Tier: Later
- Shape: `#` (1 cell)
- Stats: +25 cargo space (25 a cell).

> **Owner comment:** _none yet_

### Bulk hold

- Status: Proposed
- Cost: 30 credits
- Trade-off: A lot of room for fuel, ammo or trade goods, for 4 grid cells that a weapon or shield could use.
- Type: Cargo bay
- Tier: Later
- Shape: `## / ##` (4 cells)
- Stats: +80 cargo space (20 a cell).

> **Owner comment:** _none yet_

### Fuel bladder

- Status: Proposed
- Cost: 16 credits
- Trade-off: Cheap, dense room that only fuel can use; ammo and trade goods still compete for the rest.
- Type: Cargo bay
- Tier: Later
- Shape: `##` (2 cells)
- Stats: +40 cargo space, fuel only (20 a cell).

> **Owner comment:** _none yet_

### Ammo magazine

- Status: Proposed
- Cost: 18 credits
- Trade-off: Speeds up kinetic weapons, but only while it holds enough ammo, and that ammo costs credits. Useless without a kinetic weapon.
- Type: Cargo bay
- Tier: Later
- Shape: `# / #` (2 cells)
- Stats: +30 cargo space, ammo only (15 a cell). While it holds at least 10 ammo, kinetic weapons have 10% shorter cooldowns.

> **Owner comment:** _none yet_

### Armoured hold

- Status: Proposed
- Cost: 30 credits
- Trade-off: Adds both cargo space and maximum hull, but takes 4 cells and costs more than either alone.
- Type: Cargo bay
- Tier: Later
- Shape: `### / #..` (4 cells)
- Stats: +65 cargo space. +4 maximum hull.

> **Owner comment:** _none yet_

### Trade hold

- Status: Proposed
- Cost: 20 credits
- Trade-off: Makes trade goods pay better, but only if the player fills cargo space with goods instead of fuel or ammo.
- Type: Cargo bay
- Tier: Later
- Shape: `## / #.` (3 cells)
- Stats: +55 cargo space. Shops pay 1 more credit a unit for trade goods you sell (3 instead of 2).

> **Owner comment:** _none yet_

### Compressed hold

- Status: Proposed
- Cost: 24 credits
- Trade-off: A dense bay, but the extra mass makes every jump cost more fuel.
- Type: Cargo bay
- Tier: Later
- Shape: `##` (2 cells)
- Stats: +50 cargo space (25 a cell). Every jump costs 1 more fuel.

> **Owner comment:** _none yet_

## Utilities

Utilities have no starting module. They change how other resources work rather than fighting directly.

### Capacitor bank

- Status: Proposed
- Cost: 16 credits
- Trade-off: A bigger energy store for bursts and the Twin pulse's bonus, but the reactor burns fuel longer to fill it, and it takes 2 cells.
- Type: Utility
- Tier: Later
- Shape: `##` (2 cells)
- Stats: +6 energy cap. Needs no power.

> **Owner comment:** _none yet_

### Repair gantry

- Status: Proposed
- Cost: 36 credits
- Trade-off: Turns energy into hull during a battle, at a steep energy price that the reactor pays in fuel. Expensive in credits and cells.
- Type: Utility
- Tier: Later
- Shape: `### / .#.` (4 cells)
- Stats: While powered, restores 1 hull every 8 seconds of combat, paying 3 energy a point. At most 4 hull a battle.

> **Owner comment:** _none yet_

### Salvage arm

- Status: Proposed
- Cost: 26 credits
- Trade-off: Pays back credits and fuel after every win, but takes 2 cells that could make the fights themselves shorter.
- Type: Utility
- Tier: Later
- Shape: `# / #` (2 cells)
- Stats: After each battle won, +4 credits and +2 fuel (fuel only if there is cargo space). Needs no power.

> **Owner comment:** _none yet_

### Targeting array

- Status: Proposed
- Cost: 30 credits
- Trade-off: Adds damage to every shot, best with multicast, but its upkeep is high and competes with the weapons it helps.
- Type: Utility
- Tier: Later
- Shape: `###` (3 cells)
- Stats: While powered, every weapon shot deals 1 more damage. Upkeep 0.8 energy a second.

> **Owner comment:** _none yet_

### Fuel recycler

- Status: Proposed
- Cost: 24 credits
- Trade-off: Reactors burn less fuel, but it takes 3 cells and only pays off over many battles.
- Type: Utility
- Tier: Later
- Shape: `#. / ##` (3 cells)
- Stats: Reactors burn fuel a third slower (seconds per fuel × 1.5). Needs no power.

> **Owner comment:** _none yet_

### Ammo fabricator

- Status: Proposed
- Cost: 26 credits
- Trade-off: Turns energy into ammo during battles, so the reactor's fuel pays for ammo. It also needs free cargo space for the ammo it makes.
- Type: Utility
- Tier: Later
- Shape: `## / #.` (3 cells)
- Stats: While powered, makes 1 ammo every 6 seconds of combat, paying 3 energy each. Stops when cargo is full.

> **Owner comment:** _none yet_

### Sensor mast

- Status: Proposed
- Cost: 20 credits
- Trade-off: Better route choices save fuel and hull, but it takes 2 cells and credits that buy nothing in battle.
- Type: Utility
- Tier: Later
- Shape: `# / #` (2 cells)
- Stats: Shows the enemy at each battle node, and the odds of each choice at event nodes, before you travel. Needs no power. Assumes the map hides these by default.

> **Owner comment:** _none yet_

### Hull bracing

- Status: Proposed
- Cost: 22 credits
- Trade-off: More maximum hull, for 3 grid cells that could hold a weapon or shield.
- Type: Utility
- Tier: Later
- Shape: `###` (3 cells)
- Stats: +5 maximum hull. Needs no power.

> **Owner comment:** _none yet_

### Damage control

- Status: Proposed
- Cost: 18 credits
- Trade-off: Cuts burn damage to a third, but its upkeep and 2 cells are wasted against enemies without burn.
- Type: Utility
- Tier: Later
- Shape: `##` (2 cells)
- Stats: While powered, burn stacks on your ship deal 1 damage and then expire, instead of 3. Upkeep 0.2 energy a second.

> **Owner comment:** _none yet_

### Emergency vent

- Status: Proposed
- Cost: 14 credits
- Trade-off: A burst of energy when the hull is low, paid for in fuel every time it fires.
- Type: Utility
- Tier: Later
- Shape: `#` (1 cell)
- Stats: Once per battle, when your hull first falls to a third of its maximum or less, stored energy fills to the cap and the ship burns 3 fuel. Needs no power.

> **Owner comment:** _none yet_

## Drone ports

Drone ports have no starting module. Each port launches one drone, as described under "Drones" above. Launching uses drone units, and the drone needs energy upkeep while it works.

### Strike drone port

- Status: Proposed
- Cost: 22 credits
- Trade-off: Extra damage on top of the weapons, paid in a drone unit at launch and energy upkeep.
- Type: Drone port
- Tier: Later
- Shape: `##` (2 cells)
- Stats: Drone deals 2 damage every 3 seconds (0.67 DPS). Launch 1 drone unit. Upkeep 0.5 energy a second.

> **Owner comment:** _none yet_

### Guard drone port

- Status: Proposed
- Cost: 28 credits
- Trade-off: Stops one enemy shot every few seconds, best against big hits and burn, for a drone unit, energy upkeep and 3 cells.
- Type: Drone port
- Tier: Later
- Shape: `## / #.` (3 cells)
- Stats: Every 8 seconds, the drone stops the next enemy shot, with its damage and burn. Against multicast it stops one shot of the volley. Launch 1 drone unit. Upkeep 0.6 energy a second.

> **Owner comment:** _none yet_

### Repair drone port

- Status: Proposed
- Cost: 36 credits
- Trade-off: Repairs hull in battle, but the upkeep is the highest of any drone and launching takes a drone unit. Expensive in credits.
- Type: Drone port
- Tier: Later
- Shape: `### / .#.` (4 cells)
- Stats: Drone restores 1 hull every 6 seconds, at most 5 a battle. Launch 1 drone unit. Upkeep 1 energy a second.

> **Owner comment:** _none yet_

### Ember drone port

- Status: Proposed
- Cost: 24 credits
- Trade-off: Steady burn damage that skips plating, but shields block it, and it costs a drone unit and energy upkeep.
- Type: Drone port
- Tier: Later
- Shape: `#. / ##` (3 cells)
- Stats: Every 5 seconds, the drone fires a 0-damage shot with burn 1 (about 0.6 DPS). Launch 1 drone unit. Upkeep 0.5 energy a second.

> **Owner comment:** _none yet_

### Needle drone port

- Status: Proposed
- Cost: 20 credits
- Trade-off: Small damage that goes through shields, for a drone unit at launch and energy upkeep.
- Type: Drone port
- Tier: Later
- Shape: `# / #` (2 cells)
- Stats: Drone deals 1 piercing damage every 2.5 seconds (0.4 DPS). Launch 1 drone unit. Upkeep 0.4 energy a second.

> **Owner comment:** _none yet_

### Swarm bay

- Status: Proposed
- Cost: 24 credits
- Trade-off: No upkeep, but the launch costs the most drone units of any port, the many small hits are weak against plating, and it takes 4 cells.
- Type: Drone port
- Tier: Later
- Shape: `## / ##` (4 cells)
- Stats: Launches 3 drones. Each deals 1 damage every 6 seconds (0.5 DPS together). Launch 3 drone units, one a drone. No upkeep; the port must still be powered.

> **Owner comment:** _none yet_

### Shield tender port

- Status: Proposed
- Cost: 22 credits
- Trade-off: Restores shield points without the shield's own energy price, but needs a shield module installed, and costs upkeep and a drone unit.
- Type: Drone port
- Tier: Later
- Shape: `##` (2 cells)
- Stats: Drone restores 1 shield point every 6 seconds, on top of the shield's own restoring. Does nothing without a shield. Launch 1 drone unit. Upkeep 0.6 energy a second.

> **Owner comment:** _none yet_

### Salvage drone port

- Status: Proposed
- Cost: 24 credits
- Trade-off: Pays credits and fuel after a win, but spends energy and a drone unit in battle without helping win it.
- Type: Drone port
- Tier: Later
- Shape: `# / #` (2 cells)
- Stats: No effect in battle. After a battle won in which the drone worked for at least 10 seconds, +5 credits and +3 fuel (fuel only if there is cargo space). Launch 1 drone unit. Upkeep 0.3 energy a second.

> **Owner comment:** _none yet_

### Decoy drone port

- Status: Proposed
- Cost: 20 credits
- Trade-off: Evasion and one sure miss each battle, paid in a drone unit at launch and energy upkeep.
- Type: Drone port
- Tier: Later
- Shape: `.# / ##` (3 cells)
- Stats: 15% evasion while the drone works. The first enemy shot of each battle misses. Launch 1 drone unit. Upkeep 0.4 energy a second.

> **Owner comment:** _none yet_

### Hunter drone port

- Status: Proposed
- Cost: 26 credits
- Trade-off: Weak early in a fight and strong once the enemy is hurt, for a drone unit, upkeep and 3 cells.
- Type: Drone port
- Tier: Later
- Shape: `###` (3 cells)
- Stats: Drone deals 1 damage every 3 seconds, 3 damage while the target's hull is below half (0.33 DPS, 1 DPS below half). Launch 1 drone unit. Upkeep 0.5 energy a second.

> **Owner comment:** _none yet_
