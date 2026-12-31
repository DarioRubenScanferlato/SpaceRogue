# Combat

This file records the rules the owner has stated, and what they leave open. Proposed mechanics that build on them are in [modules](../content/modules/README.md#assumed-mechanics).

## Owner's rules

**Weapon charge.** A weapon generally starts a battle uncharged. It charges over its cooldown and fires at full charge.

**Weapon energy.** A weapon pays as it charges. When energy is short, every module gets its share, based on its allocation, and charges more slowly. Firing spends what it stored, and it starts charging again from zero.

**Allocation.** The player sets the energy each module gets, in steps of 0.5 a second. With stored energy, the player can request more than the assigned reactor generates, up to each module’s normal draw limit (T99). When reserves run out, keep the settings and share available power. Lowering a setting remains possible. Further increases must fit generation until the reserve recovers.

**Reactors.** A ship can have more than one reactor. A module is assigned to only one reactor, which is a small penalty for stacking reactors.

**Research outpost (D54, T209).** The first installed reactor gets the entire output bonus or storage penalty for the run. On removal the change transfers to the next installed reactor. Successful tuning speeds fuel burn on every reactor.

**Act 1 balance (T99).** Every starting reactor can sustain its starting weapon. Adding a shield, thruster or second weapon should force allocation choices during ordinary early fights on every hull. Check whether stored energy lasts through the fight even when demand exceeds production.

**Stored energy.** Stored energy covers the difference when demand exceeds generation. A surplus builds up when the modules take little. Stored energy doesn't carry into the next fight: each starts from the reactor's starting energy.

**Assigning modules.** The player assigns modules to reactors only when there is more than one, and only outside combat, such as at a port or a rest stop. An energy bonus or penalty applies to the reactor it is connected to.

**Drones.** A drone port launches a drone for one drone unit. Drone units are not ammo. Units are bought at shops or found in random events. Each launch consumes one unit permanently (T32). The beta sells Strike, Guard, Repair, Ember, Needle and Shield tender ports and units. Each unit takes three cargo spaces. A powered port charges at its upkeep rate until it spends four energy, then launches. Losing power pauses the drone. Restoring power resumes it without another launch. In the alpha, drones can't be targeted, by either side. Targeting comes in the beta, after which a drone can be destroyed and its port can launch another. Drones can attack, heal or give other bonuses.

The rule that combat resolves automatically, with the player only allocating energy, is in [AGENTS.md](../../AGENTS.md#combat).

**Edges.** With no fuel a reactor stops producing, and stored energy can still be spent. If neither side can hurt the other, the battle ends with no rewards. When both sides fire at once, the player's shot resolves first. The port warns when you leave without a weapon.

**Shields.** Rechargeable shields start empty on both sides. Each keeps its own points. A hit drains active shields in random order before reaching hull. Only Ablative shell opens full because it cannot recharge. Emergency bubble starts empty and buys protection once below half hull. See the [shield comparison](shield-study.md) for costs and measured results. A ship holding points shows a shell round its hull: thicker and brighter for each point, faint while stunned, and gone at zero. Shots a shield stops land on it (T289).

The listed time is for one point at full power. Divide energy per point by actual power to get the time at lower power. A Deflector needs 3 energy over at least 3 seconds. At 0.5 energy/s it takes 6 seconds. Charging pauses without power, during Stun or at capacity. Idle-charge needs a full store and Fuel-fed spends one fuel for two points. Extra capacity from a Field spacer starts empty.

**Sharing energy.** Alpha powers the cheapest weapons first. In beta (D36), each reactor gives its assigned weapons 0.5 energy per second in seeded rounds until demand or generation runs out. Other modules retain their priority. The player can still allocate stored power manually.

**Draw rates.** Avoid rates that aren't a multiple of 0.5 a second. Where a card's energy and time give one, keep the time and round the energy up (T104, D63).

**Elites (T101, D34).** Keep the first third of each sixteen-jump beta act free of elites. Scatter three or four visible elite battles on distinct steps from seven through fifteen. Keep a route to the boss that avoids them.

**Rewards.** The player picks which rewards to take, and can always jettison cargo to make room. Choose supplies only changes which new rewards to accept. Open Ship in the top bar to discard owned ship mods or select a cargo quantity and confirm it after an ordinary win (T105, T183).

**Enemies.** Each has a challenge rating from 1 to 10, where 10 is one of the last enemies of act 3, so act 1 uses 1 to 3. The seed fixes every fight when the run starts, so a Sensor mast can show it. In Act 1 ordinary fights are rated 1 through step five and 2 thereafter. Elites are rated 3. In the beta, fights can have several enemy ships.

**Versions.** The alpha has energy allocation only. The beta Escape burner charges only while powered. Once full, it lets the ship leave without rewards, keeping damage and supply costs. It cannot bypass the final boss (T46). Outfit sometimes offers one of the [approved consumables](../content/items.md#consumables) (D38, T177, T213). Use Patch kit from Ship → Cargo on the map. Use the other supplies during a fight, including while paused. They free cargo space immediately. A refill that would have no effect leaves the consumable in cargo. Targeting is still planned for beta.

**Procedural enemies (T171, beta playtest).** A battle node draws its existing type at the scheduled rating. A separate seed fixes its class, silhouette and battery. The sensor shows class and type. Scrappers pair the skiff and crawler, Arc pairs the wisp and picket, Pyre pairs the moth and carrier, Corsairs pair the cutter and Act 2 support frigate, and Lancers use the interceptor. Family names and paint are provisional.

Light hulls trade durability for faster attacks. Line ships sit in the middle. Heavy ships have more hull and give up some sustained reactor output. Shield recovery or evasion can also vary. Some weapons split one hit across two barrels. Signature effects, half-hull behavior, loot, elite markers and drone stock stay with the original type. The Wooden frigate, scripted guards, ambushes and bosses keep their earlier behavior.

**Enemies have energy.** An enemy has a reactor and energy, like the player. Guns and rechargeable shields share available power in proportion to demand. A shield adds one energy/s to nominal production and one stored energy. It draws one energy/s while charging, so its seconds per point also give its energy cost. A shortage slows both guns and shields. A standard reactor sustains the previous firing schedule. For playtesting it stores one second of full demand and runs without player fuel (D27, T93).

## Attack warnings

Each gun shows time to impact. Warnings brighten for the last two seconds. Some attacks expose a core after firing. Shields drop and cannot recharge during that opening. Shots gain half their damage, rounded up, before plating. The countdown uses battle time and stops on pause.

**Timed defences (T223, beta playtest).** Set a powered shield or powered evasion drive to zero for two battle seconds. Its row counts down until ready. Restoring allocation starts two seconds of bonus. A shield triples the charge bought by each unit of energy. A drive adds 35 percentage points of evasion while its upkeep is paid, with the usual 60% total cap. Free charge, passive fins, fuel boosters and shields with no energy draw gain nothing.

Pause to change power. Only simulated steps count. Cutting power again ends the burst. A partial setting starts the timer too, so give jets their full upkeep. Stun and power shortages waste time in the window. Keep shields on through rapid volleys, use a long windup to reset, or risk the jets against a piercing shot. Releasing power after a hit leaves more for the gun during an exposed core. [Matched results](opening-study.md#timed-defences-t223).

## Setting power (T274, T275)

Energy is drawn as blue rectangles, light when full and dark when empty (owner, T274). Each is half a unit: stored energy, a module's charge and its power setting all use them. A module has an off switch and one cell for each 0.5 of energy a second it can use. Click a cell to set that rate, or turn the wheel for one step. Cells its reactor can't feed are striped. A stunned or dry module keeps its setting with a faded switch. The fight and the Power tab draw the same control.

## Overheat

Overheat replaces Burn in alpha (T108). Each ship has one stack count. A shot adds stacks if no shield points remain after direct damage. A shot that breaks the last shield can apply Overheat.

One second after the first stack lands, deal hull damage equal to the current count, then remove one stack. Repeat every second of battle time until zero. New stacks add to the count without restarting the clock. Three stacks alone deal 3, 2 and 1 damage on successive seconds.

Existing stacks ignore shields, plating and evasion. Resolve ticks before shots on the same step, enemy hull first. Clear all stacks at battle end.

Overheat modifiers keep the one-second clock. Rebalance each affected ship mod and flag the proposal for owner review (D31).

## Beta status effects

Either side can be affected. [Status effects](../content/modules/README.md#status-effects) has the rules.

- **Slow:** an opponent’s module gains half charge for the same cost. T83 includes kinetic cooldowns, shield restoration, workshop timers, drone ports and Escape.
- **Brownout:** the opponent's reactor produces less energy. T84 applies reductions after a hit, starting with the next production step. Output bottoms out at zero and the reserve stays usable. The beta shop sells the Leech beam for Brownout and the Tar launcher for Slow (T125).
- **Stun:** an opponent's module stops working for a short time.
- **Weak:** the opponent deals 25% less kinetic or energy damage.
- **Vulnerable:** the opponent takes 25% more damage.

D39 pauses stunned modules without spending energy or losing charge. Their shields and drones are inactive. Apply Weak and Vulnerable per weapon or drone hit before shields and plating. Round each hit independently. The effects cancel each other and leave Overheat unchanged. All effects expire after battle.

The module or ship mod that applies an effect sets how long it lasts. Slow, Stun, Weak and Vulnerable don't stack in strength, and applying one again adds time. Brownouts stack, each counted on its own. Slow and Stun hit a random module, every module or a named one.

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

- Ship mods aren't assigned to reactors today. Which reactor does a ship mod's energy bonus go to?

## Beta decisions and playtest priorities

- D37 ranks ordinary enemies against the same seeded fleet entering each act. Sort by increasing enemy win rate, breaking all-player-win ties by hull damage. Use lower, middle and upper thirds on steps 1–4, 5–8 and 9–11. Act 1 uses ratings 1–2 and elite 3. Act 2 uses 4–6, Act 3 uses 7–9 and late elites reach 10. Keep the final boss separate.
- T82 adds targeting on both sides with the Act 2 Corsair support frigate. Start drones at two hull before bonuses. D40 gives each gun its own target. Select the gun, then the target. Default to hull and return to it when no drones remain. Overkill stays on the destroyed drone. Anti-drone guns prefer live drones and break ties by seed. Enemies also prioritise drones whose damage per second exceeds the other weapons. Relaunching costs charge and a new unit.
- D41 starts overclocking with the approved Surge lattice alone. Display the pending mode, switch at the next charge cycle and preserve the count of overclocked points.
- P03 calls for inspecting module effects mid-fight and comparing upgrade impact against cost. Single-weapon openings offered few choices.
- P04 calls for testing a screen that caps individual hits at one, enemy retreats that divert power to thrusters at low hull and bonuses for adjacent modules. These mechanics still need detailed proposals.

## Reading beta weapons (T151)

Read the burst icon as damage per hit and the arrows as shots per volley. The clock is the minimum time for one full cycle. The bolt or cartridge gives the energy or ammo cost of the whole volley. The diamond names special effects. Hover for the rules and sustained rates. With many modules, combat retains the compact title and hover details to avoid overlapping the next row.

![Weapon comparison](pictures/t151-guns.png)
![Two weapon readouts](pictures/t151-battle.png)

## Volleys (T269)

The shots of a volley leave 0.1 seconds apart, on both sides, and each shows its own projectile, impact and number. The volley is paid for once, when its first shot leaves. It then finishes even if the gun is stunned, loses its power or runs out of ammo. A gun's charge builds again meanwhile, but the next volley waits for this one. Each shot resolves on its own against what it finds when it lands: shields, evasion, Overheat and weakened guns all apply shot by shot.

A volley keeps the ship it was aimed at. Shots still to come are lost when that ship is destroyed, or when the ship firing them is. Your shots move from a destroyed drone to the next live drone, or else the hull (T255). Enemy shots at a destroyed drone or escort are lost. What a slow gun feeds, such as a Flywheel barrier, arrives with the last shot. A fight can't end in a draw while shots are still on the way.

![A volley at normal speed](pictures/t269-volley.png)

## Reviewed beta rules

- D50 approves one Act 2 support frigate variant for testing in one faction. It carries a light gun, no shield and a Strike port with two units. Use two base hull per drone. Simulate against Act 2 fleets before expanding it.
- T134 allows either side to use screens. An enemy that escapes awards no loot. See [screens and escapes](screens-and-escapes.md) for the proposed timing.

## Formations (T199)

After the first jump, ordinary Scrap skiffs, Ore crawlers, Lancer interceptors, Bastion pickets and Act 2 Corsair support frigates can split into a pair or trio. The map seed chooses once. A scan shows the count. The first jump, elites, stations, bosses and event battles keep their existing encounters.

Select a gun on the deck or by name, then click a ship, its readout or a live drone. A, B and C keep their letters for the entire fight. When a drone dies, its attackers take that ship's next live drone, or else its hull, and the rest of the volley follows (T255). When a ship dies, its attackers switch to the first surviving hull, and extra projectiles from the killing volley are spent. Automatic friendly drones and thermite use the first live ship. Each opponent runs its own reactor, shields, effects, firing clock and core exposure. Only the last kill earns the encounter payout and one victory. Escape keeps damage and supply costs without paying loot.

For playtesting, divide the generated hull across the group. Scale battery output for the average number of ships alive under focused fire. Stagger shots to give the player separate windows for defence. Each support frigate in a group has one launch. The trio takes longer to deploy because three simultaneous drones made the encounter substantially harder.

Run `npm run --silent sim -- --formations` to compare each eligible template and rating. Each row uses the same three unmodified starter offers on seeds 1–120, the same generated enemy, starting power and battle seed. Guns focus targets in letter order. The table shows player win percentage and mean hull lost per fight, including losses. All 9,720 fights finished inside the cap. Later acts here stress the same starters, so the results measure relative difficulty and cannot predict a campaign win rate.

| Act | Rating | Enemy | One | Pair | Trio |
| --- | --- | --- | --- | --- | --- |
| 1 | 1 | Scrap skiff | 100.0% / 3.35 | 100.0% / 3.60 | 100.0% / 3.85 |
| 1 | 1 | Ore crawler | 100.0% / 4.55 | 100.0% / 4.92 | 100.0% / 4.47 |
| 1 | 2 | Lancer interceptor | 99.7% / 8.74 | 99.7% / 8.80 | 98.9% / 9.66 |
| 1 | 2 | Bastion picket | 99.7% / 7.63 | 100.0% / 7.38 | 100.0% / 7.42 |
| 2 | 5 | Lancer interceptor | 98.3% / 11.47 | 96.4% / 11.58 | 97.2% / 11.74 |
| 2 | 5 | Bastion picket | 99.2% / 9.04 | 100.0% / 8.97 | 100.0% / 8.98 |
| 2 | 5 | Corsair support frigate | 56.4% / 20.90 | 56.1% / 21.03 | 55.8% / 20.66 |
| 3 | 8 | Lancer interceptor | 97.5% / 13.04 | 93.9% / 12.75 | 94.2% / 13.81 |
| 3 | 8 | Bastion picket | 98.1% / 11.07 | 100.0% / 9.72 | 100.0% / 9.98 |

### Support ships (T200)

Two in ten ordinary map fights after the first jump that don't split have one support ship: a Repair tender or a Jammer picket. They take part of the leader's hull budget. The repair arm restores an ally's hull instead of firing and can't finish a stalled fight. Run `npm run --silent sim -- --support`. At default power, with three starters over 120 seeds, win rates stay within six points of the leader alone in every act and hull lost within 1.3. Targeting was fixed at the leader first or the support first, so a player who switches well may do better.

## Drone targeting (T82)

The Act 2 Corsair support frigate uses a Strike port alongside its light gun. The port draws from the same reactor. Launching and firing have separate countdowns. The second launch is the last.

Click a weapon on the deck or its name, then click the drone or enemy hull. Each gun remembers its target. A drone has two hull and no shield. Excess damage from the killing shot stays on that drone. Later shots in the volley, and other guns aimed at it, take the next live drone, or else the hull (T255). Other guns keep their targets. A replacement needs a fresh charge and another unit.

Enemy anti-drone guns prefer a live drone. Other guns prioritise an active Strike drone whose sustained damage per second exceeds the strongest installed gun at full power. Ties among eligible drones use the battle seed.

![Aiming the Split beam in a staged Act 2 encounter](pictures/t82-aim.png)

## Approved combat mods (T211)

Count successful Overheat applications across the ship for Slow-burn gel. A shot stopped with shield points remaining does not advance the count, even if Focusing lens strips the last point afterward. The lens bonus never spills into hull. Ember drone hits count toward gel, which adds 0.2 energy per second to its upkeep (T216).

Cold trace extends timed debuffs, leaving stack-based Overheat alone. Apply ship-wide reactor penalties once in installation order. Ballast capacitors fill available storage after start penalties. Heat reclamator (formerly Heat rivets) checks before the damage tick and keeps the stack if there is no room for one full energy.

## One-use supplies (T213)

Phoenix Foam repairs immediately and adds Overheat without restarting its timer. Cold Snap removes stacks and temporarily stops generation while keeping stored energy available. Decoy Crate pauses combat while the player selects one unit of trade goods. The next enemy volley misses, including every projectile. A follow-up volley is a separate attack. Pressure Valve spends only whole shield points for which the full energy gain fits across the ship’s reactors.

Exit Interview (D52) pauses the fight to preview the enemy’s base payout and the cargo each module needs. Mark one gun, shield or active drone port that will fit after spending the supply. Victory packs it before optional loot and replaces only the base credits. Keep bonuses and bounties. If the hold has filled up, keep the credits instead. Escape, defeat and draws give no module. The final boss has no recovery option.

Recovered equipment uses standard player mounts. Guns keep the rolled shot count, damage, cooldown and compatible effects. Enemy-specific firing scripts and charge do not transfer. The preview shows the playable version.

**Pressure Valve playtest.** In 270 paired Act 1 encounters, use the valve once below 2 stored energy with shields left. Ten seeds per enemy, automatic allocation, Fission core, Heavy screen, Cargo pod, 22 hull and 30 fuel. Test a Pulse laser, two Pulse lasers, and Ion cannon plus Pulse laser. In the 240 non-piercing fights, the valve triggered 160 times. Wins fell from 210 to 200 and 110 fights ended with less hull. In the 30 piercing fights it triggered 20 times and both groups won all 30. No paired win finished faster. This tests one activation rule. Try a stronger version before expanding its role.

## Tow drones and support ports (T216)

The Scrapper tender starts with two drones firing three seconds apart. A third launches once, strictly below half hull. Each has two hull and cannot be replaced. Click a weapon, then a numbered drone. Damage from the shot that kills a drone never carries over, but later shots in the volley move on (T255). A win has a seeded 30% chance to offer one Ember, Needle or Shield tender port.

Ember deals no direct damage. Its Overheat needs an exposed hull. Needle pierces shields. Shield tender restores a point to the first incomplete shield in installation order, without consuming its charge. It cannot bank points while all shields are full.

## Support modules (T215)

[Upgrade modules](../content/modules/upgrade-modules.md) apply across shared edges. A Field spacer increases the maximum without changing opening points. Fast fuse triggers on the first loss of a shield’s last point, including a Pressure Valve drain. Charge bonuses stop at a full point and respect the normal restoration conditions.

Vector vanes count active drives only, including fuel and passive thrusters. Apply the ship-wide vane limit before the overall evasion cap. Copper braid reduces energy costs without changing cycle lengths. Slipstream coil links a powered thruster and rechargeable shield touching the same coil. Multiple shots or duplicate coils cannot charge a shield twice during its cooldown.

## Overdrive core and Flywheel barrier (T217)

The [Overdrive core](../content/modules/reactors.md#overdrive-core) counts fixed steps in which it actually produces energy. Each core keeps a separate counter. Full storage with no demand, no fuel left to burn or zero output pauses the counter. Even partial production counts. The cost goes straight to the hull, can end the fight and resets with the next battle. The countdown above the reactor shows remaining production time.

The [Flywheel barrier](../content/modules/shields.md#flywheel-barrier) opens empty and takes no power. Use the weapon’s base cooldown at its current refit before temporary effects, ship mods or adjacent boosters. Each qualifying volley restores points once its last shot has left, even on a miss, once per gun regardless of projectile count. No ammo means no volley. Each barrier caps independently. Decay runs from battle start, including when empty or stunned. On the same step, decay happens before player volleys and enemy fire comes last. A stunned barrier misses the gain. The bar shows current points and the text counts down to the next loss.

See the [paired comparison](shield-study.md#slow-volleys-and-reactor-wear-t217) and [refit catalogue](../content/upgrades.md).

## Fight reward choices (T218)

T218 owner revision pending. Remove the older reward and the text above “Choose one bonus or skip”. The following describes the current build.

After a beta victory outside a boss fight, take one of three different bonuses or skip. There is no listed payout on top, and the result screen shows only the choice (T218 owner note). Exit Interview packs its marked module in place of that choice when it fits. The seed fixes the choices at battle start. No reward for escape, a draw or defeat.

Credits are always available. The other slots draw from patching missing hull, fuel and ammo. Higher challenge raises the amounts. An elite always replaces one slot with a module or ship mod. The Scrapper tender retains its existing chance of a drone module. Modules travel packed until the next stop, even if the grid is full. Crates must fit in full after guaranteed loot. Decline supplies or open Ship to free space, then try again.

A station clear leads straight to the stronger three-way act reward, now skippable, without a second payout screen. Paying for passage still counts as a clear. The final station ends the run.

## Playback controls (T239, T242)

Space starts, pauses or resumes. Click Speed to cycle 1×, 2× and 4× or press the corresponding number key. Changing speed leaves pause and the combat step size alone.

## Later station bosses (D55, T81)

Acts 2 and 3 need separate enemies with their own wiki entries. Keep ordinary opponents procedural. The owner selected Bell Buoy for Act 2 and Night Shift for Act 3 (D57). Until T81 implements them, both stations still use scaled Dreadnoughts. See the [boss proposals](../content/bosses.md) for their mechanics.

## Escort (T201)

A rescued ship fights on the player's side. It has 6 hull and one gun (1 damage every 5 seconds) that fires at the first enemy still flying, through screens, plating and evasion. While it lives, each enemy volley has a 20% chance to go for it. It has no screen and can't dodge. It repairs between fights, is gone once destroyed, and leaves when the next act starts. Numbers are first drafts.

## Blackouts (T81)

Night Shift dims its station on a clock tied to its floodlight cannon. Both ships lose half their output for four seconds, ending as the cannon fires. The cannon is already charged, so the dark doesn't delay it. Below half hull the dark starts as the cannon fires instead, and the station's shield is down while it lasts. A warning counts down three seconds before each one. Stored energy covers the gap, as with any brownout.

## Crits

A crit is a shot that deals double damage (owner, T293). Content text says “crits” and doesn’t repeat what that means.

## Factions (T273)

Seven ordinary enemies fly for [four factions](../content/factions.md) on map encounters. Each keeps its guns, warning cues, rewards and place in the draw, and gets the faction's ship, name and bonus. Every wing of a split fleet has the bonus. Station guards, event fights, bosses, elites, drone specialists and support ships fly for no one.

- **Armrest, Momentum.** The gun charges 10% faster after 10 seconds of battle and another 10% every 10 seconds, up to 40%. Slow and Stun still apply on top. The countdown allows for it.
- **Dominion, Parade armour.** The ship has 1 plating on top of its own until its hull is at half or less. Then that plating goes and its guns charge 25% faster.
- **Omnigrasp, Itemised damage.** Each shot that takes hull bills 2 credits, up to 14 a fight and never more than the player holds as it starts. Dodged and fully shielded shots, Overheat and damage to drones or the escort bill nothing. The credits go when the fight ends, won or escaped.
- **Long Table, Low and slow.** A shot that takes hull adds 1 Overheat and takes 1 less hull, down to 1. It adds nothing while any shield point is left.

[What the bonuses change](faction-study.md) in simulation.

A faction ship draws its fittings from its own seed, so two ships of one class in a split fleet differ (owner, T273).

## Conditional modules (T294)

**Coward's core** makes 1 energy a second, or 3 while the hull is below half. It follows the hull during a fight, so a repair takes it back down. A unit of fuel is worth 33 energy at either rate, so the raised rate burns fuel three times as fast.

**Bounce screen** costs the attacker 1 hull for each shot it takes any of. A piercing shot passes it and costs nothing. It can destroy a ship.

**Jumper cables** link the weapons beside them. When one fires, each other one gains the charge it would gain in 1 second at full power, at no energy. A gun can't go over full, and a stunned or released one gains nothing. Two cables touching the same guns add up.

## Ship mods that change a fight (T295)

Four owner-rated ship mods, one of each per ship. Exact values are in `src/content/port.ts`.

- **Dead man’s switch** catches a killing enemy shot or Overheat: the ship stays on 1 hull and every gun is loaded. It does not catch the hull a reactor burns. The rest of the volley that set it off goes nowhere. It works once a run and is then gone.
- **Overflow coil** keeps the reactor running, and burning fuel, while storage is full. This deliberately breaks the usual rule (T295). The saved energy strikes the ship the first gun is aimed at. Shields take it first, plating reduces it, and it can't miss.
- **Chain reaction** adds half a charge to every gun when a ship or drone is destroyed. A stunned or releasing gun takes none.
- **Scar tissue** works on the first drop from half hull or more to below half in each fight. The extra maximum hull lasts for the run.

## Plasma guns (D58, T245)

A Plasma gun charges from its reactor like other energy guns but doesn't fire by itself. Press Release, at any point from 4 stored energy, including while paused. Damage, or the number of shots for Plasma scatter, scales with the store and rounds down. Overheat scales the same way. A full store stops drawing energy and waits. Without power or while stunned the gun keeps its store, and a stunned gun can't be released. The store is lost when the fight ends. The balance is in [plasma-study.md](plasma-study.md).

## Kept power settings (T253)

The last energy setting you give each module is kept for the run and opens the next fight. Modules you haven't set follow the usual opening rules with the energy left. A setting the module or reactor can't take is cut to fit. Changes a fight makes by itself aren't kept.

**Planning the opening (T252).** Click the ship, then Power. The panel previews the next combat roll without advancing it. Output, draw and balance use the same calculation as the reactor in combat. Draw is the current request, which can be below the slider setting for an idle workshop or a drive below upkeep. Each reactor has its own reserve and its own limit. A surplus on one cannot cover a shortfall on another.

Use the half-unit controls between battles. A stored charge allows explicit settings above generation. Planning an excess also saves other active settings on that reactor so they stay in place. Otherwise untouched modules use the normal opening allocation. An empty store limits new demand to generation. A refit that makes a preference too high limits it to sustainable power for that opening and keeps the original preference. The preview reflects the current ship, cargo and event charge. They can change before combat. In a fight the panel shows a read-only snapshot.

## Echo barrel (T301)

It charges like any gun, then fires a copy of the last volley another of your guns fired, at its own target.

- The copy takes the damage and shots as they left the gun, with their effects, such as piercing, Overheat or Slow. A Foundry twin's two volleys are both copied.
- It pays that volley's ammo again, and waits, charged, while there isn't enough.
- Until something else has fired in the fight, it holds its charge.
- Ship mods and grafts apply to its shots as to any others. Boosters beside it change its charge and ammo, not the damage it copies.
- It can't be fused, upgraded or chosen for the vow.

