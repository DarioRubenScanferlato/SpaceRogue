# Random events

See the [beta voice guide](../design/event-voice.md) for the T150 dialogue pass.

Proposed random events: situations with an uncertain outcome, found at event nodes. Entries follow the [proposal format](README.md#proposal-format).

Besides the common fields, each event describes the situation, the player's choices, and each choice's possible outcomes with their odds.

Events are not sold, so each entry's cost is "Not sold". Every number is a first guess for playtesting.

## Assumed mechanics

Shared mechanics, such as trade goods and maximum hull, are defined once in [modules](modules/README.md#assumed-mechanics). These apply to events only:

**Event selection.** The seed determines the encounters when the map is built. Events can appear on parallel branches at the same step. With the Act 1 pool, a route never visits the same event twice.

**Odds are seeded.** Each outcome is rolled with the run's seeded generator when the player makes the choice. The odds of a choice add up to 100%.

**Unaffordable choices.** A choice the player can't pay for (fuel, credits, ammo or cargo space) is shown but can't be picked, as AGENTS.md requires. Leaving is always possible.

**Battles from events.** Some outcomes start a battle with an enemy from [enemies](enemies.md). It plays like a battle node and gives that enemy's normal rewards.

**Module rewards.** An outcome that gives a module offers one random non-starter module of the stated type. The player can leave it, install it in a free spot or pack it if the deck is full and the hold has space (T209). The player can remove or sell modules at a port.

**Sealed crates (T209).** The ship reserves the required cargo until entering a shop, including the port between acts. Delivery pays automatically. Opening the crates instead gives credits and as much ammunition as fits. There is no trap or contraband.

**Fuel to hold position.** Some choices cost fuel to keep the ship steady while working. This is an event cost, separate from travel.

## Events

### Silent freighter

- Status: In game
- Review: Approved
- Cost: Not sold
- Trade-off: Boarding risks hull for credits and fuel; stripping the hull is safe but costs fuel.
- Situation and choices: see [events in game](events-in-game.md).

> **Owner comment:** _none yet_

### Ion squall

- Status: In game
- Review: Approved
- Cost: Not sold
- Trade-off: Flying through risks hull for a chance at a charged reactor; going around costs fuel.
- Situation and choices: see [events in game](events-in-game.md).

> **Owner comment:** _none yet_

### Fuel peddler

- Status: In game
- Review: Approved
- Cost: Not sold
- Trade-off: Cheaper fuel than at a port, for credits or ammo, limited by cargo space.
- Situation and choices: see [events in game](events-in-game.md).

> **Owner comment:** _none yet_

### Ore-rich asteroid

- Status: In game
- Review: Approved
- Cost: Not sold
- Trade-off: Fuel and hull risk for ore, which takes cargo space until a shop buys it.
- Situation and choices: see [events in game](events-in-game.md).

> **Owner comment:** Make outcomes deterministic

### Sealed crates

- Status: In game
- Review: Approved
- Cost: Not sold
- Trade-off: Reserve cargo space for a larger payout at the next shop or take ammo and a smaller payment now.
- Situation and choices: [Sealed crates](events-in-game.md#sealed-crates).

> **Owner comment:** I like the idea, but I would remove the trap and the contraband

### Stranded pilot

- Status: In game
- Review: Approved
- Cost: Not sold
- Trade-off: Fuel for credits or a module, with the payoff uncertain unless the player sells the fuel outright.
- Situation and choices: [Stranded pilot](events-in-game.md#stranded-pilot).

> **Owner comment:** _none yet_

### Wired weapon rack

- Status: In game
- Review: Approved
- Cost: Not sold
- Trade-off: A free weapon, paid for with a hull risk or with fuel spent to make it safe.
- Situation and choices: [Wired weapon rack](events-in-game.md#wired-weapon-rack).

> **Owner comment:** _none yet_

### Dead star

- Status: Proposed
- Review: Rejected
- Rating: 1
- Cost: Not sold
- Trade-off: A slingshot can save a jump's fuel at a hull risk; skirting the well costs a little fuel.
- Situation: A collapsed star bends the lane around it.
- Choices:
  - **Slingshot around it.** 60%: your next jump costs no fuel. 40%: the hull strains; lose 3 hull, and the next jump costs normal fuel.
  - **Skirt the well.** Costs 1 fuel. 100%: nothing else happens.

> **Owner comment:** _none yet_

### Research outpost

- Status: In game
- Review: Approved
- Cost: Not sold
- Trade-off: More energy for the rest of the run in exchange for faster fuel burn, with a chance of losing energy cap instead; or fuel for credits.
- Situation: Scientists offer to tune your reactor in exchange for test data.
- Choices:
  - **Let them tune it.** On success (70%), the first installed reactor gains 0.5 energy per second and all reactors burn fuel faster (seconds per fuel × 0.8). On failure (30%), the first installed reactor loses 2 energy capacity and the scientists pay you 10 credits. The changes last for the run. If the affected reactor is removed, the next installed reactor inherits the full output bonus or storage penalty (D54).
  - **Sell them sensor logs.** Costs 2 fuel. 100%: +10 credits.
  - **Leave.** Nothing happens.

> **Owner comment:** _none yet_

### Toll gate

- Status: In game
- Review: Approved
- Cost: Not sold
- Situation: A cutter blocks the lane. Its captain wants a fee in unmarked credits.
- Choices and odds: [Toll gate](events-in-game.md#toll-gate).

> **Owner comment:** _none yet_

### Glass forge

- Status: In game
- Review: Approved
- Cost: Not sold
- Situation: A solar kiln can fuse a patch to your hull before the next flare.
- Choices and odds: [Glass forge](events-in-game.md#glass-forge).

> **Owner comment:** _none yet_

### Funeral orbit

- Status: In game
- Review: Approved
- Cost: Not sold
- Situation: A ring of memorial satellites drifts toward the sun. A family offers a bounty.
- Choices and odds: [Funeral orbit](events-in-game.md#funeral-orbit).

> **Owner comment:** _none yet_

### Cold storage

- Status: In game
- Review: Approved
- Cost: Not sold
- Situation: A dead depot has enough battery power to open one bay.
- Choices and odds: [Cold storage](events-in-game.md#cold-storage).

> **Owner comment:** _none yet_

### Mine choir

- Status: In game
- Review: Approved
- Cost: Not sold
- Situation: The mines sing in sequence. A salvage crew will pay for a clear channel.
- Choices and odds: [Mine choir](events-in-game.md#mine-choir).

> **Owner comment:** _none yet_

### Sun sail

- Status: In game
- Review: Approved
- Cost: Not sold
- Situation: An abandoned foil sail still catches light. You can tap it once.
- Choices and odds: [Sun sail](events-in-game.md#sun-sail).

> **Owner comment:** _none yet_

### Ghost market

- Status: In game
- Review: Approved
- Cost: Not sold
- Situation: A broker wants ammunition for a colony that vanished years ago.
- Choices and odds: [Ghost market](events-in-game.md#ghost-market).

> **Owner comment:** _none yet_

### Racing beacon

- Status: In game
- Review: Approved
- Cost: Not sold
- Situation: A racing club offers prize money for a fast lap through the rings.
- Choices and odds: [Racing beacon](events-in-game.md#racing-beacon).

> **Owner comment:** _none yet_

### Surgical drones

- Status: In game
- Review: Approved
- Cost: Not sold
- Situation: A hospital swarm mistakes your ship for a patient.
- Choices and odds: [Surgical drones](events-in-game.md#surgical-drones).

> **Owner comment:** _none yet_

### Black box

- Status: In game
- Review: Approved
- Cost: Not sold
- Situation: A distress recorder is transmitting military codes in the clear.
- Choices and odds: [Black box](events-in-game.md#black-box).

> **Owner comment:** _none yet_

### Ice comet

- Status: In game
- Review: Approved
- Cost: Not sold
- Situation: A comet crosses the lane. Its tail is rich in reactor fuel.
- Choices and odds: [Ice comet](events-in-game.md#ice-comet).

> **Owner comment:** _none yet_

### Mirror array

- Status: In game
- Review: Approved
- Cost: Not sold
- Situation: A broken solar mirror is about to sweep a nearby settlement.
- Choices and odds: [Mirror array](events-in-game.md#mirror-array).

> **Owner comment:** _none yet_

### Auction pod

- Status: In game
- Review: Approved
- Cost: Not sold
- Situation: Two sealed lots remain. The auctioneer refuses to open either.
- Choices and odds: [Auction pod](events-in-game.md#auction-pod).

> **Owner comment:** _none yet_

### Gravity well

- Status: In game
- Review: Approved
- Cost: Not sold
- Situation: A research probe hangs just above the point of no return.
- Choices and odds: [Gravity well](events-in-game.md#gravity-well).

> **Owner comment:** _none yet_

### Red crossing

- Status: In game
- Review: Approved
- Cost: Not sold
- Situation: A convoy needs an escort through a pirate blockade.
- Choices and odds: [Red crossing](events-in-game.md#red-crossing).

> **Owner comment:** _none yet_

### Static garden

- Status: In game
- Review: Approved
- Cost: Not sold
- Situation: Metallic blossoms store charge in a drifting field of wires.
- Choices and odds: [Static garden](events-in-game.md#static-garden).

> **Owner comment:** _none yet_

### Last lifeboat

- Status: In game
- Review: Approved
- Cost: Not sold
- Situation: A lifeboat has air for one more hour. It needs a push to reach the station.
- Choices and odds: [Last lifeboat](events-in-game.md#last-lifeboat).

> **Owner comment:** _none yet_

### Scrap press

- Status: In game
- Review: Approved
- Cost: Not sold
- Situation: An automated foundry sells a single cycle of its fabrication line.
- Choices and odds: [Scrap press](events-in-game.md#scrap-press).

> **Owner comment:** _none yet_

### Distress decoy

- Status: In game
- Review: Approved
- Cost: Not sold
- Situation: A fake distress beacon guards a cache. Its owner is still close.
- Choices and odds: [Distress decoy](events-in-game.md#distress-decoy).

> **Owner comment:** _none yet_

### Storm chaser

- Status: In game
- Review: Approved
- Cost: Not sold
- Situation: A scientist wants to test a lightning rod on a moving hull.
- Choices and odds: [Storm chaser](events-in-game.md#storm-chaser).

> **Owner comment:** _none yet_

### Passenger

- Status: In game
- Review: Approved
- Cost: Not sold
- Trade-off: Reserve six cargo units and follow a marked route for payment, or take an advance and give up the ship mod.
- Situation and choices: [Approved in T131](../design/encounters.md#passenger).

> **Owner comment:** _none yet_

### Drift trader

- Status: In game
- Review: Approved
- Cost: Not sold
- Trade-off: Spend credits on exclusive stock without selling or rerolling.
- Situation and choices: [Approved in T131](../design/encounters.md#drift-trader).

> **Owner comment:** _none yet_

### Derelict tender

- Status: In game
- Review: Approved
- Cost: Not sold
- Trade-off: Risk damage for a module, spend scrap on an upgrade or risk combat for a ship mod.
- Situation and choices: [Approved in T131](../design/encounters.md#derelict-tender).

> **Owner comment:** _none yet_

### Under fire

- Status: In game
- Cost: Not sold
- Trade-off: Take a fight you could skip for a ship that flies with you until the next act.
- Situation and choices: A courier is under attack (T201). Fight beside it. If it survives the win it escorts you, fires on its own, draws some enemy volleys and repairs between fights. No picture until approved.

> **Owner comment:** _none yet_

### Moonlighting welder

- Status: In game
- Cost: Not sold
- Trade-off: Spend the credits you would shop with, or risk 6 hull, for an upgrade between stations.
- Situation and choices: A welder has one station upgrade on her tug, named before you choose (T285). Pay 45 credits to have it fitted. Or hold the torch for free: half the time it is fitted, half the time you lose 6 hull and get nothing. Or move along. A ship with every upgrade can only move along. No picture until approved.

> **Owner comment:** _none yet_

## Review batch 09

### The last bus

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 09
- Cost: Not sold
- Trade-off: Sell range or buy repairs.
- Situation and choices: A shuttle has one jump left. Give it 2 fuel for 12 credits, pay 8 credits to ride its repair tender for 4 hull, or wave it on.

> **Owner comment:** _none yet_

### Drill practice

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 09
- Cost: Not sold
- Trade-off: Sell ammunition or hull to fund a refit.
- Situation and choices: A cadet range needs targets. Spend 3 ammo for 4 scrap, take 2 hull damage for 16 credits, or leave.

> **Owner comment:** _none yet_

### Half a bridge

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 09
- Cost: Not sold
- Trade-off: Choose jump range or crafting materials.
- Situation and choices: A broken gantry blocks a salvage cache. Spend 2 scrap for 6 fuel, or spend 1 fuel to tow away 3 scrap. Leave both behind for free.

> **Owner comment:** _none yet_

### Return postage

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 09
- Cost: Not sold
- Trade-off: Carry freight or resupply immediately.
- Situation and choices: A drifting parcel has a prepaid label. Deliver it in 4 cargo space for 15 credits at the next shop, open it for 3 ammo now, or decline.

> **Owner comment:** _none yet_

### A clean cut

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 09
- Cost: Not sold
- Trade-off: Give up equipment or cash for parts.
- Situation and choices: A salvage crew offers to cut out one installed module of your choice for 6 scrap. Buy 2 scrap for 8 credits instead or decline.

> **Owner comment:** _none yet_

### The quiet auction

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 09
- Cost: Not sold
- Trade-off: Choose range or firepower under a cargo limit.
- Situation and choices: Pick one lot before the shutters close. Pay 10 credits for 6 fuel or 12 credits for 8 ammo, or keep your cash.

> **Owner comment:** _none yet_

### Wrong number

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 09
- Cost: Not sold
- Trade-off: Preserve crafting stock or cash.
- Situation and choices: A mechanic mistakes you for a customer. Trade 3 scrap for 6 hull repairs, buy 2 repairs for 5 credits, or correct the call and leave.

> **Owner comment:** _none yet_

### The scenic route

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 09
- Cost: Not sold
- Trade-off: Carry equipment through danger or sell range immediately.
- Situation and choices: A survey crew needs a camera carried through the next fight. Reserve 3 cargo until victory for 5 scrap, sell them 1 fuel for 5 credits, or pass.

> **Owner comment:** _none yet_

### Under the table

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 09
- Cost: Not sold
- Trade-off: Cash in cargo early or keep it and extend your route.
- Situation and choices: An inspector offers to buy one trade good at its normal sale price plus 8 credits. Alternatively pay 6 credits for 3 fuel or leave.

> **Owner comment:** _none yet_

### The open mic

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 09
- Cost: Not sold
- Trade-off: Spend shots to widen future stock or take cash now.
- Situation and choices: A station wants a weapons demonstration. Spend 2 ammo for a free reroll at the next shop, take 5 credits for a recorded interview, or decline.

> **Owner comment:** _none yet_

### Cut the queue

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 09
- Cost: Not sold
- Trade-off: Choose which reserve to draw down before the next fight.
- Situation and choices: A tug offers priority service. Pay 15 credits to repair 7 hull or give 2 fuel for 3 repairs. Waiting costs nothing and gives nothing.

> **Owner comment:** _none yet_

### Box of bolts

- Status: Proposed
- Review: Approved
- Rating: 4
- Batch: 09
- Cost: Not sold
- Trade-off: Stock up for the next fight or carry goods to sell at a shop.
- Situation and choices: The dealer weighs everything by the crate. Swap any quantity of fuel, ammo, ore or scrap one for one, within your cargo limit. Or leave.

> **Owner comment:** _none yet_

#### Before revision T246

> - Status: Proposed
> - Review: Rejected
> - Rating: 1
> - Batch: 09
> - Cost: Not sold
> - Trade-off: Rebalance supplies without needing extra cargo space.
> - Situation and choices: A parts dealer offers a swap. Exchange 4 ammo for 4 fuel or 4 fuel for 4 ammo. Decline to keep your load.
>
> > **Owner comment:** make it more interesting, maybe add trade ore and scrap, and make it unrestricted amounts

## Review batch 10

Events that change your build (T246). Every outcome is fixed and shown before you choose. Unique rewards described here exist only through their event.

These entries assume new deck rules. A **new edge cell** must join the deck. A **sealed cell** can never hold a module again. A **reserved cell** accepts only the named module or type. A **charged cell** changes the module covering it. All four last for the run.

### Recut hull

- Status: In game
- Review: Approved
- Rating: 4
- Batch: 10
- Cost: Not sold
- Trade-off: Gain the shape you want for credits you would spend on gear.
- Situation and choices: A hull tailor offers to reshape your deck. Pay 20 credits to move up to three empty cells anywhere along the edge, or leave.

> **Owner comment:** _none yet_

### Live bulkhead

- Status: Proposed
- Review: Approved
- Batch: 10
- Cost: Not sold
- Trade-off: Faster charging against a higher power bill.
- Situation and choices: A split power main runs under the deck. Choose an empty cell to wire in: the module covering it charges 25% faster and uses 1 more energy. Or cap the main and leave.

> **Owner comment:** _none yet_

### Foundry twins

- Status: Proposed
- Review: Approved
- Rating: 4
- Batch: 10
- Cost: Not sold
- Trade-off: Get two guns into one footprint and give up independent aiming and timing.
- Situation and choices: “Two guns. One trigger.” Fuse two fitted guns or leave. Keep the larger footprint, both guns’ damage and costs, and the slower cooldown.

> **Owner comment:** _none yet_

#### Before revision T246

> - Status: Proposed
> - Review: Approved
> - Rating: 4
> - Batch: 10
> - Cost: Not sold
> - Trade-off: Get two guns into one footprint and give up independent aiming and timing.
> - Situation and choices: Two welders offer to fuse two fitted weapons. The fused gun keeps the larger shape, deals both guns’ damage and costs both guns’ energy and ammo on the slower cooldown. Or leave.
>
> > **Owner comment:** Ok but don't be very verbose in the event

### The grafting table

- Status: Proposed
- Review: Approved
- Rating: 4
- Batch: 10
- Cost: Not sold
- Trade-off: A permanent weapon trait for maximum hull.
- Situation and choices: A ship surgeon grafts one trait to a weapon for 4 maximum hull. Splinter: each volley also hits every enemy ship and drone you aren’t targeting for half damage. Leech: a kill repairs 3 hull. Spark: the gun starts each fight charged. Or leave.

> **Owner comment:** _none yet_

#### Before revision T293

> - Status: Proposed
> - Review: Approved
> - Rating: 4
> - Batch: 10
> - Cost: Not sold
> - Trade-off: A permanent weapon trait for maximum hull.
> - Situation and choices: A ship surgeon grafts one trait to a weapon for 4 maximum hull. Splinter: each volley also hits the oldest drone. Leech: a kill repairs 3 hull. Spark: the gun starts each fight charged. Or leave.
>
> > **Owner comment:** rework splinter to do half damage to non targeted enemies

### Hull barnacle

- Status: Proposed
- Review: Approved
- Rating: 3
- Batch: 10
- Cost: Not sold
- Trade-off: A growing deck in exchange for one cell you can never clear.
- Situation and choices: Something alive clings to the hull. Let it stay on an empty cell: every third victory it grows one new edge cell beside it. It cannot be removed. Or burn it off and leave.

> **Owner comment:** _none yet_

### The stowaway tinker

- Status: Proposed
- Review: Approved
- Rating: 4
- Batch: 10
- Cost: Not sold
- Trade-off: Free upgrades for two cells of deck space.
- Situation and choices: A mechanic is living in your vents. Give up two adjacent empty cells as a workshop: after every third victory the tinker upgrades one module of your choice free. Or drop them at the next dock.

> **Owner comment:** _none yet_

### Flagship spine

- Status: Proposed
- Review: Approved
- Rating: 3
- Batch: 10
- Cost: Not sold
- Trade-off: A huge unique gun for a long strip of reserved deck.
- Situation and choices: A dead flagship still carries its main gun. Bolt on four cells in a line that only the Spine cannon can use: 12 damage every 12 seconds using 24 energy. Or leave it.

> **Owner comment:** _none yet_

### Chop shop

- Status: Proposed
- Batch: 10
- Cost: Not sold
- Trade-off: Pay credits and give up a module you built around for a rarer one.
- Situation and choices: A pirate yard lays out three modules one rarity above yours, all shown. Trade one fitted module of the same type and 15 credits for one of them, which arrives with as many upgrades as the one you give up, or walk away.

> **Owner comment:** _none yet_

#### Before revision T293

> - Status: Proposed
> - Review: Approved
> - Rating: 2
> - Flags: Underpowered
> - Batch: 10
> - Cost: Not sold
> - Trade-off: Pay credits and lose your upgrades for a rarer module.
> - Situation and choices: A pirate yard lays out three modules one rarity above yours, all shown. Trade one fitted module of the same type and 30 credits for one of them, losing its upgrades, or walk away.
>
> > **Owner comment:** _none yet_


#### Before revision T293

> - Status: Proposed
> - Review: Rejected
> - Rating: 1
> - Flags: Overpowered
> - Batch: 10
> - Cost: Not sold
> - Trade-off: Swap a module you know for a rarer one and lose what it did for your build.
> - Situation and choices: A pirate yard lays out three modules one rarity above yours, all shown. Trade one fitted module of the same type for one of them, or walk away.
>
> > **Owner comment:** _none yet_

### The heart in the jar

- Status: Proposed
- Review: Approved
- Batch: 10
- Cost: Not sold
- Trade-off: A reactor that grows over the run but cannot be swapped out.
- Situation and choices: A smuggler sells a living core for 30 credits. Unique reactor, 2 cells: starts at 1 energy a second and gains 0.25 after every third victory. Once installed it cannot be removed. Or refuse.

> **Owner comment:** _none yet_

### Sealed gallery

- Status: Proposed
- Review: Approved
- Rating: 4
- Batch: 10
- Cost: Not sold
- Trade-off: Permanent deck space for a rare module.
- Situation and choices: A vault door is wedged into a station wreck. Weld two of your empty cells shut to brace it open and take a shown Rare module, or leave the door.

> **Owner comment:** _none yet_

### Meteor wound

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 10
- Cost: Not sold
- Trade-off: Choose a tougher hull with less room, or a gun port.
- Situation and choices: A rock punches through an empty cell. Plate it over for 5 maximum hull and lose the cell, or frame it as a gun port: only a weapon fits there and it deals 1 more damage per hit.

> **Owner comment:** _none yet_

### The orphan drone

- Status: Proposed
- Review: Approved
- Rating: 2
- Batch: 10
- Cost: Not sold
- Trade-off: A free helper for one cell and a share of your power.
- Situation and choices: A lost gun drone follows you home. Dock it on an empty cell as a unique drone port: it launches once each fight without spending a drone unit and needs 1 power. Or send it off.

> **Owner comment:** _none yet_

### Vow of one gun

- Status: Proposed
- Review: Approved
- Rating: 4
- Batch: 10
- Cost: Not sold
- Trade-off: Far more damage from one weapon and no second weapon for the run.
- Situation and choices: A gunnery monk will tune one weapon to deal 60% more damage. Your other weapons come off the deck and no other weapon can be fitted this run. Or decline the vow.

> **Owner comment:** _none yet_

### Magnetar pass

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 10
- Cost: Not sold
- Trade-off: Stronger adjacency for the run at the price of maximum hull.
- Situation and choices: A dead star’s field can magnetise your deck. Fly close and lose 4 maximum hull: adjacency bonuses also reach diagonal neighbours for the rest of the run. Or keep your distance.

> **Owner comment:** _none yet_

#### Before revision T293

> - Status: Proposed
> - Review: Rejected
> - Rating: 1
> - Flags: Interesting but rework
> - Batch: 10
> - Cost: Not sold
> - Trade-off: Stronger adjacency this act for hull now.
> - Situation and choices: A dead star’s field can magnetise your deck. Fly close for 6 hull damage: until the act ends, adjacency bonuses also reach diagonal neighbours. Or keep your distance.
>
> > **Owner comment:** _none yet_

### Hollow floor

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 10
- Cost: Not sold
- Trade-off: Permanent cargo space for deck room.
- Situation and choices: A dockhand offers to cut a hold under your floor. Choose up to three empty edge cells: each becomes 10 permanent cargo space and can never hold a module. Or leave.

> **Owner comment:** _none yet_

#### Before revision T293

> - Status: Proposed
> - Review: Rejected
> - Rating: 1
> - Flags: Underpowered
> - Batch: 10
> - Cost: Not sold
> - Trade-off: Permanent cargo space for deck room.
> - Situation and choices: A dockhand offers to cut a hold under your floor. Choose up to three empty edge cells: each becomes 5 permanent cargo space and can never hold a module. Or leave.
>
> > **Owner comment:** _none yet_

### Shipwright’s crate

- Status: Proposed
- Review: Approved
- Rating: 4
- Batch: 10
- Cost: Not sold
- Trade-off: Carry dead weight until the boss to earn a bigger deck.
- Situation and choices: A shipwright asks you to haul a crate occupying three deck cells to the act’s station. Deliver it and it unfolds into three new edge cells of your choosing. Refuse, or dump it later for nothing.

> **Owner comment:** _none yet_

### Melt it down

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 10
- Cost: Not sold
- Trade-off: Lose a ship mod to push one module further than shops can.
- Situation and choices: A roadside forge melts one of your ship mods into a module. That module gains one upgrade, even beyond its second rank, using its second-rank step again. Or keep the mod.

> **Owner comment:** _none yet_

### Pink slips

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 10
- Cost: Not sold
- Trade-off: Stake a module for a chance at a better one.
- Situation and choices: A rival captain shows one Rare module and asks you to stake one of yours. Fight them: win and you keep both, escape and yours is gone. Or decline.

> **Owner comment:** _none yet_

### The bolted turret

- Status: Proposed
- Review: Approved
- Rating: 3
- Batch: 10
- Cost: Not sold
- Trade-off: A strong free gun that you can never move or unplug.
- Situation and choices: An abandoned turret still tracks you. Accept a unique weapon on two empty cells: 4 damage every 4 seconds, using no ammo. It always draws 2 energy a second and cannot be moved or removed. Or leave it.

> **Owner comment:** _none yet_

### Mirror dock

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 10
- Cost: Not sold
- Trade-off: A second copy of a module that shares one power control.
- Situation and choices: An old replicator has one charge left. Copy a fitted one-cell or two-cell module into free space for 8 scrap. The pair always receive the same power setting. Or leave.

> **Owner comment:** _none yet_

### Loaned legend

- Status: Proposed
- Review: Approved
- Rating: 4
- Batch: 10
- Cost: Not sold
- Trade-off: Fit a powerful module now and reserve credits to keep it.
- Situation and choices: A rental clerk has polished the serial number off a Legendary module. Borrow the displayed module if it fits, or leave. Pay 30 credits at any shop this act to keep it. Otherwise the clerk collects it at the station.

> **Owner comment:** _none yet_

#### Before revision T246

> - Status: Proposed
> - Review: Rejected
> - Rating: 1
> - Batch: 10
> - Cost: Starting bonus
> - Trade-off: A great module now against a debt you must meet.
> - Effect: Borrow the shown Legendary module. Pay 30 credits at any shop to keep it. Return it at the end of the act if unpaid.
>
> > **Owner comment:** Not a starting bonus, incorporate into an event


#### Before revision T246

> - Status: Proposed
> - Review: Approved
> - Rating: 2
> - Batch: 10
> - Cost: Starting bonus
> - Trade-off: A great module now against a debt you must meet.
> - Effect: Take a shown Legendary module. Pay 40 credits at your first and second shops or lose it.
>
> > **Owner comment:** Pay 30 at any shop or lose it
