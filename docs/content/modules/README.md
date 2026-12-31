# Modules

Proposed modules of every type: thrusters, reactor, weapons, shields, cargo bay, utilities, drone ports and upgrade modules. The starting modules in the game are listed in [starting-modules.md](../starting-modules.md). Entries follow the [proposal format](../README.md#proposal-format).

Besides the common fields, each module lists its type, whether it is in the starting pool, its shape and its stats. A module written for a build also names its [archetype](../../design/archetypes.md).

Non-starter modules aim to be 1.3 to 2 times as effective as starting ones, and to cost more ship space, energy, fuel, ammo or credits. Every number is a first guess for playtesting. Shapes use the notation of [starting-modules.md](../starting-modules.md): `#` is a cell, `.` is empty, rows are separated by `/`.

| Module type |
| --- |
| [Thrusters](thrusters.md) |
| [Reactors](reactors.md) |
| [Weapons](weapons.md) |
| [Shields](shields.md) |
| [Cargo bays](cargo-bays.md) |
| [Utilities](utilities.md) |
| [Drone ports](drone-ports.md) |
| [Upgrade modules](upgrade-modules.md) |

## Assumed mechanics

The proposals in this file, and in [ship mods](../items.md), [events](../events.md) and [enemies](../enemies.md), rely on these mechanics. Shields, evasion, plating, Overheat, piercing, upkeep, multicast, ramp, breaker and restricted cargo bays are in the game; the rest aren't yet. Those marked "owner's rule" are decided and recorded in [combat](../../design/combat.md), with the questions they leave open. Each of the others can be accepted or rejected on its own.

**Powered modules.** The player decides which modules get energy, and can change that during a battle. A module that needs energy works only while powered. The allocation can happen at interval of 0.5 energy/s

**Energy per action (owner's rule for weapons).** A weapon takes its energy while it charges, and so does a shield. Both take it from the reactor they are assigned to. When energy is short it is shared out in proportion.

**Upkeep.** Some modules drain a steady amount of energy per second while powered, such as thrusters and drone ports. If stored energy runs out, upkeep modules stop working until it recovers.

**Overclocking (owner's rule).** Some weapons and shields have an overclock built in: a switch between modes, used during a battle (D22), where the overclocked mode gives more and has a drawback. It belongs to that module alone. It isn't a module of its own or something fitted to another. Beta.

**Energy per fuel.** Not a new rule, but a way to compare reactors. The reactor burns fuel only while it produces energy, and it idles at the cap. So the fuel a battle costs is roughly the energy spent, divided by the reactor's energy per fuel (energy per second times seconds per fuel). Upkeep and fast-firing weapons cost fuel this way. Some reactors can be overclocked to produce extra energy, but with a lower efficiency.

**Several reactors (owner's rule).** A ship can install more than one reactor, and each module is assigned to only one, outside combat. The proposals assume each reactor keeps its own stored energy, cap and battle-start energy, so one reactor's spare energy can't power another's modules. Each burns its own fuel while it runs.

**Weapon charge (owner's rule).** A weapon generally starts a battle uncharged, charges over its cooldown and fires at full charge, so its first shot comes one full cooldown in. If two shots land at the same moment, the player's shot resolves first.

**Kinetic weapons and ammo.** A kinetic weapon pays ammo per shot (or per volley) from cargo, and no energy. Without ammo it does not fire. One unit of ammo takes one unit of cargo space, as does one unit of fuel (D32).

**Multicast.** A weapon fires several shots in one volley. The listed energy or ammo cost is per volley. Each shot is resolved on its own: it can miss, and plating and per-shot bonuses apply to each.

**Crits (owner).** A crit is a shot that deals double damage. A card says that something crits, or gives its chance to, and doesn’t explain what a crit is. (T293)

**Ramp.** A weapon's damage grows by a set amount after each shot, up to a maximum. The bonus resets at the start of every battle, and whenever the weapon is ready to fire but can't (unpowered, or short of energy or ammo). A miss does not reset it.

**Conditional bonus.** A weapon deals extra damage while a condition holds when the shot lands. Conditions used here: the target has no shield points; the target's hull is below half its maximum; your stored energy is at the cap when the volley fires.

**Shields.** Rechargeable shields start empty on both sides. Each keeps its own points. A hit drains active shields in random order before reaching hull. Only Ablative shell opens full because it cannot recharge. Emergency bubble starts empty and buys protection once below half hull. See the [shield comparison](../../design/shield-study.md) for costs and measured results.

**Evasion.** A chance for each incoming shot to miss, rolled with the run's seeded generator. Thrusters and some drones give evasion. Evasion from several sources adds up, to at most 60%. Overheat damage can't miss.

**Plating.** Reduces the damage of each shot that reaches the hull by a set amount, to a minimum of 1. It does not reduce Overheat damage. Plating punishes many small hits and barely touches big ones.

**Overheat.** Follow the [alpha combat rules](../../design/combat.md#overheat).

**Piercing.** A piercing shot skips shields and goes straight to the hull. Evasion and plating still apply.

**Breaker.** A breaker shot deals double damage to shield points. Once the shields are empty, the rest of the shot hits the hull at its normal damage. Example: a 3-damage breaker shot against 2 shield points spends 1 damage to remove both points, and the other 2 damage hits the hull.

**Drones (owner's rule).** Launching a drone costs a drone unit, which is not ammo, and charging the launch costs energy that depends on the drone. In the alpha a drone can't be targeted. Drones can attack, heal or give other bonuses.

**Drone details.** A port launches its drone when the battle starts, if it is powered then, or else when it is first powered. Without a drone unit it doesn't launch. A launched drone acts on its own timer while its port is powered and paying upkeep. Drone shots can miss and are affected by shields and plating like weapon shots.

**Jump discount.** Some modules lower the fuel cost of each jump. A jump always costs at least 1 fuel.

**Escape.** A new player action, besides energy allocation. Beta only: the alpha has no other action in a fight. A module with an escape charge fills it while powered. When the charge is full, the player can leave the battle. Leaving gives no rewards and keeps the damage taken.

**Maximum hull.** The ship's hull can't be repaired above its maximum. Some modules and ship mods raise or lower the maximum. Raising it also adds the same amount of current hull; lowering it cuts current hull if it is above the new maximum.

**Trade goods.** Cargo with no use on board, such as ore. One unit takes one unit of cargo space. Shops buy it, at 2 credits a unit unless an entry says otherwise. Trade goods can be a single or multiple units. They have different costs and selling prices based on the cost.

**Restricted cargo bays.** A bay marked "fuel only" or "ammo only" adds capacity that only that resource can use.

### Status effects

The five effects are the owner's, and so are the rules under "How they work" (D27). All of them are beta. Brownout is a name proposed for the owner's "hack" or energy malfunction.

| Effect | What it does | Strength |
| --- | --- | --- |
| Slow | A module charges more slowly while still burning energy | Half the charge for the same energy |
| Brownout | A reactor produces less energy | Set by what causes it, such as 1 energy a second less |
| Stun | A module stops working for a short time | Stops it |
| Weak | Deals less kinetic or energy damage | 25% less |
| Vulnerable | Takes more damage | 25% more |

**How they work.**

- How long an effect lasts is set by the module or ship mod that applies it, so each entry says. For example, a missile can deal 1 damage and Slow one module for 2 seconds.
- Slow, Stun, Weak and Vulnerable don't stack in strength. Applying one again adds its time to the time left.
- Brownout stacks. Each one is counted on its own, with its own amount and time: 0.5 a second less for 2 seconds and 2 a second less for 1 second can both run at once.
- Slow and Stun hit a random module, every module, or a named one, as the entry that applies them says. A named module that isn't there means no effect.
- Enemies have a reactor and energy, so Brownout works on them as on the player.

**Interactions approved in D39.**

- A Stunned module keeps its charge and draws no energy, and its shield or drone does nothing.
- Apply Weak and Vulnerable to each weapon and drone hit before shields and plating. Round to the nearest whole point on each hit, so a one-point shot still deals one. They cancel when both apply. Overheat is unchanged.
- Each effect on either ship ends when the battle does.
