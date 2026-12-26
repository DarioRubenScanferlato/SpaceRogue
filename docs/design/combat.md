# Combat

The first slice of combat is built: one enemy, weapons and reactors. This file records the rules the owner has stated, and what they leave open. Proposed mechanics that build on them are in [modules](../content/modules/README.md#assumed-mechanics).

## Owner's rules

**Weapon charge.** A weapon generally starts a battle uncharged. It charges over its cooldown and fires at full charge.

**Weapon energy.** A weapon pays as it charges. When energy is short, every module gets its share, based on its allocation, and charges more slowly. Firing spends what it stored, and it starts charging again from zero.

**Allocation.** The player sets the energy each module gets, in steps of 0.5 a second. With stored energy, the player can request more than the assigned reactor generates, up to each module’s normal draw limit (T99). When reserves run out, keep the settings and share available power. Lowering a setting remains possible. Further increases must fit generation until the reserve recovers.

**Reactors.** A ship can have more than one reactor. A module is assigned to only one reactor, which is a small penalty for stacking reactors.

**Act 1 balance (T99).** Every starting reactor can sustain its starting weapon. Adding a shield, thruster or second weapon should force allocation choices during ordinary early fights on every hull. Check whether stored energy lasts through the fight even when demand exceeds production.

**Stored energy.** Stored energy covers the difference when demand exceeds generation. A surplus builds up when the modules take little. Stored energy doesn't carry into the next fight: each starts from the reactor's starting energy.

**Assigning modules.** The player assigns modules to reactors only when there is more than one, and only outside combat, such as at a port or a rest stop. An energy bonus or penalty applies to the reactor it is connected to.

**Drones.** A drone port launches a drone for one drone unit. Drone units are not ammo. Units are bought at shops or found in random events. Each launch consumes one unit permanently (T32). The beta sells Strike, Guard and Repair ports and units. Each unit takes three cargo spaces. A powered port charges at its upkeep rate until it spends four energy, then launches. Losing power pauses the drone. Restoring power resumes it without another launch. In the alpha, drones can't be targeted, by either side. Targeting comes in the beta, after which a drone can be destroyed and its port can launch another. Drones can attack, heal or give other bonuses.

The rule that combat resolves automatically, with the player only allocating energy, is in [AGENTS.md](../../AGENTS.md#combat).

**Edges.** With no fuel a reactor stops producing, and stored energy can still be spent. If neither side can hurt the other, the battle ends with no rewards. When both sides fire at once, the player's shot resolves first. The port warns when you leave without a weapon.

**Shields.** Each shield keeps its own points. A hit takes its damage from one of the shields that are up, picked at random, until targeting comes in the beta. What that shield can't stop goes on to another.

**Sharing energy.** Alpha powers the cheapest weapons first. In beta (D36), each reactor gives its assigned weapons 0.5 energy per second in seeded rounds until demand or generation runs out. Other modules retain their priority. The player can still allocate stored power manually.

**Draw rates.** Avoid rates that aren't a multiple of 0.5 a second.

**Elites (T101, D34).** Keep the first third of each twelve-step act free of elites. Scatter three or four visible elite battles on distinct steps from five through eleven. Keep a route to the boss that avoids them.

**Rewards.** The player picks which rewards to take, and can always jettison cargo to make room. Keep the reward screen uncluttered and replace the separate −1 and −5 controls (T105).

**Enemies.** Each has a challenge rating from 1 to 10, where 10 is one of the last enemies of act 3, so act 1 uses 1 to 3. The seed fixes every fight when the run starts, so a Sensor mast can show it. In Act 1 ordinary fights are rated 1 through step five and 2 thereafter. Elites are rated 3. In the beta, fights can have several enemy ships.

**Versions.** The alpha has energy allocation only. The beta Escape burner charges only while powered. Once full, it lets the ship leave without rewards, keeping damage and supply costs. It cannot bypass the final boss (T46). The beta Goods tab sells the four [approved consumables](../content/items.md#consumables) from D38. Use them during a fight, including while paused. They free cargo space immediately. A refill that would have no effect leaves the item in cargo. Targeting is still planned for beta.

**Procedural enemies (T171, beta playtest).** A battle node draws its existing type at the scheduled rating. A separate seed fixes its class, silhouette and battery. The sensor shows class and type. Scrappers pair the skiff and crawler, Arc pairs the wisp and picket, Pyre pairs the moth and carrier, Corsairs pair the cutter and Act 2 support frigate, and Lancers use the interceptor. Family names and paint are provisional.

Light hulls trade durability for faster attacks. Line ships sit in the middle. Heavy ships have more hull and give up some sustained reactor output. Shield recovery or evasion can also vary. Some weapons split one hit across two barrels. Signature effects, half-hull behavior, loot, elite markers and drone stock stay with the original type. The Wooden frigate, scripted guards, ambushes and bosses keep their earlier behavior.

**Enemies have energy.** An enemy has a reactor and energy, like the player. Weapons share output and stored energy equally. A standard reactor sustains the previous firing schedule. For playtesting it stores one second of full demand and runs without player fuel (D27, T93).

## Attack warnings

Each gun shows time to impact. Warnings brighten for the last two seconds. Some attacks expose a core after firing. Shields drop and cannot recharge during that opening. Shots gain half their damage, rounded up, before plating. The countdown uses battle time and stops on pause.

## Overheat

Overheat replaces Burn in alpha (T108). Each ship has one stack count. A shot adds stacks if no shield points remain after direct damage. A shot that breaks the last shield can apply Overheat.

One second after the first stack lands, deal hull damage equal to the current count, then remove one stack. Repeat every second of battle time until zero. New stacks add to the count without restarting the clock. Three stacks alone deal 3, 2 and 1 damage on successive seconds.

Existing stacks ignore shields, plating and evasion. Resolve ticks before shots on the same step, enemy hull first. Clear all stacks at battle end.

Overheat modifiers keep the one-second clock. Rebalance each affected item and flag the proposal for owner review (D31).

## Beta status effects

Either side can be affected. [Status effects](../content/modules/README.md#status-effects) has the rules.

- **Slow:** an opponent’s module gains half charge for the same cost. T83 includes kinetic cooldowns, shield restoration, workshop timers, drone ports and Escape.
- **Brownout:** the opponent's reactor produces less energy. T84 applies reductions after a hit, starting with the next production step. Output bottoms out at zero and the reserve stays usable. The beta shop sells the Leech beam for Brownout and the Tar launcher for Slow (T125).
- **Stun:** an opponent's module stops working for a short time.
- **Weak:** the opponent deals 25% less kinetic or energy damage.
- **Vulnerable:** the opponent takes 25% more damage.

D39 pauses stunned modules without spending energy or losing charge. Their shields and drones are inactive. Apply Weak and Vulnerable per weapon or drone hit before shields and plating. Round each hit independently. The effects cancel each other and leave Overheat unchanged. All effects expire after battle.

The module or item that applies an effect sets how long it lasts. Slow, Stun, Weak and Vulnerable don't stack in strength, and applying one again adds time. Brownouts stack, each counted on its own. Slow and Stun hit a random module, every module or a named one.

## Picks the code made

Listed for the owner in D23, who changed none of these.

- A weapon never draws faster than its cooldown needs.
- A reactor takes a whole unit of fuel as it starts on it, and keeps the rest of the unit for later in the same fight.
- A battle starts paused, with each weapon already given what energy there is for it.
- A weapon given no energy keeps its charge. A ramping weapon loses its ramp.
- A module the player hasn't plugged into a reactor draws from the one with the most to spare.

## Act 1 boss

The map and ship selection reveal the Dreadnought. Its siege battery exposes the core and drops the shield after firing. At half hull or below it abandons the shield and starts charging a thermal lance. Each lance shot adds Overheat to both ships and exposes the core briefly. The player still controls only energy allocation.

Destroying the boss wins the run immediately. There is no loot screen or further travel. New run returns to ship selection with no resources carried over.

## Open questions

Each is a decision in the [tracker](../tracker/README.md).

- Items aren't assigned to reactors today. Which reactor does an item's energy bonus go to?

## Beta decisions and playtest priorities

- D37 ranks ordinary enemies against the same seeded fleet entering each act. Sort by increasing enemy win rate, breaking all-player-win ties by hull damage. Use lower, middle and upper thirds on steps 1–4, 5–8 and 9–11. Act 1 uses ratings 1–2 and elite 3. Act 2 uses 4–6, Act 3 uses 7–9 and late elites reach 10. Keep the final boss separate.
- T82 waits for enemy drones and introduces targeting on both sides together. Start drones at two hull before bonuses. D40 gives each gun its own target. Select the gun, then the target. Default to hull and return to it when no drones remain. Overkill stays on the destroyed drone. Anti-drone guns prefer live drones and break ties by seed. Enemies also prioritise drones whose damage per second exceeds the other weapons. Relaunching costs charge and a new unit.
- D41 starts overclocking with the approved Surge lattice alone. Display the pending mode, switch at the next charge cycle and preserve the count of overclocked points.
- P03 calls for inspecting module effects mid-fight and comparing upgrade impact against cost. Single-weapon openings offered few choices.
- P04 calls for testing a screen that caps individual hits at one, enemy retreats that divert power to thrusters at low hull and bonuses for adjacent modules. These mechanics still need detailed proposals.

## Reading beta weapons (T151)

Read the burst icon as damage per hit and the arrows as shots per volley. The clock is the minimum time for one full cycle. The bolt or cartridge gives the energy or ammo cost of the whole volley. The diamond names special effects. Hover for the rules and sustained rates. With many modules, combat retains the compact title and hover details to avoid overlapping the next row.

![Weapon comparison](pictures/t151-guns.png)
![Two weapon readouts](pictures/t151-battle.png)

## Reviewed beta rules

- D50 approves one Act 2 support frigate variant for testing in one faction. It carries a light gun, no shield and a Strike port with two units. Use two base hull per drone. Simulate against Act 2 fleets before expanding it.
- T134 allows either side to use screens. An enemy that escapes awards no loot. See [screens and escapes](screens-and-escapes.md) for the proposed timing.

## Drone targeting (T82)

The Act 2 Corsair support frigate uses a Strike port alongside its light gun. The port draws from the same reactor. Launching and firing have separate countdowns. The second launch is the last.

Click a weapon on the deck or its name, then click the drone or enemy hull. Each gun remembers its target. A drone has two hull and no shield. Excess damage from the whole volley stays on that drone. When it dies, guns return to the hull. A replacement needs a fresh charge and another unit.

Enemy anti-drone guns prefer a live drone. Other guns prioritise an active Strike drone whose sustained damage per second exceeds the strongest installed gun at full power. Ties among eligible drones use the battle seed.

![Aiming the Split beam in a staged Act 2 encounter](pictures/t82-aim.png)
