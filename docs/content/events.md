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

**Module rewards.** An outcome that gives a module offers one random later-tier module of the stated type. If it doesn't fit on the grid, the player can turn it down. The player can remove or sell modules at a port.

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

- Status: Proposed
- Review: Approved
- Cost: Not sold
- Trade-off: Reserve cargo space for a larger payout at the next shop or take ammo and a smaller payment now.
- Situation: A courier at a beacon asks you to carry 8 sealed crates to the next shop.
- Choices:
  - **Carry them.** Needs 8 free cargo space. The crates fill it until you reach a shop, where you get 24 credits.
  - **Open them.** Needs 8 free cargo space for a moment. Take 10 ammo and 6 credits. Discard the crates and give up the delivery fee.
  - **Refuse.** Nothing happens.

> **Owner comment:** I like the idea, but I would remove the trap and the contraband

### Stranded pilot

- Status: Proposed
- Review: Approved
- Cost: Not sold
- Trade-off: Fuel for credits or a module, with the payoff uncertain unless the player sells the fuel outright.
- Situation: A pilot in a crippled shuttle asks for 6 fuel to reach a station.
- Choices:
  - **Give 6 fuel.** 50%: they wire you 16 credits. 30%: they hand over a later-tier thruster, shield or utility module. 20%: thanks, and nothing else.
  - **Sell them 6 fuel.** 100%: +10 credits.
  - **Leave.** Nothing happens.

> **Owner comment:** _none yet_

### Wired weapon rack

- Status: Proposed
- Review: Approved
- Cost: Not sold
- Trade-off: A free weapon, paid for with a hull risk or with fuel spent to make it safe.
- Situation: A wreck holds an intact weapon rack, wired with charges.
- Choices:
  - **Grab it fast.** 65%: gain a later-tier weapon. 35%: the charges go off; lose 6 hull and get nothing.
  - **Disarm it.** Costs 4 fuel. 90%: gain a later-tier weapon. 10%: lose 3 hull and get nothing.
  - **Leave.** Nothing happens.

> **Owner comment:** _none yet_

### Dead star

- Status: Proposed
- Review: Rejected
- Cost: Not sold
- Trade-off: A slingshot can save a jump's fuel at a hull risk; skirting the well costs a little fuel.
- Situation: A collapsed star bends the lane around it.
- Choices:
  - **Slingshot around it.** 60%: your next jump costs no fuel. 40%: the hull strains; lose 3 hull, and the next jump costs normal fuel.
  - **Skirt the well.** Costs 1 fuel. 100%: nothing else happens.

> **Owner comment:** _none yet_

### Research outpost

- Status: Proposed
- Review: Approved
- Cost: Not sold
- Trade-off: More energy for the rest of the run in exchange for faster fuel burn, with a chance of losing energy cap instead; or fuel for credits.
- Situation: Scientists offer to tune your reactor in exchange for test data.
- Choices:
  - **Let them tune it.** 70%: total reactor output +0.5 energy a second for the rest of the run, but reactors burn fuel faster (seconds per fuel × 0.8). 30%: botched; -2 energy cap for the rest of the run, and they pay you 10 credits.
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

- Status: Proposed
- Review: Approved
- Cost: Not sold
- Trade-off: Reserve six cargo units and follow a marked route for payment, or take an advance and give up the item.
- Situation and choices: [Approved in T131](../design/encounters.md#passenger).

> **Owner comment:** _none yet_

### Drift trader

- Status: Proposed
- Review: Approved
- Cost: Not sold
- Trade-off: Spend credits on exclusive stock without selling or rerolling.
- Situation and choices: [Approved in T131](../design/encounters.md#drift-trader).

> **Owner comment:** _none yet_

### Derelict tender

- Status: Proposed
- Review: Approved
- Cost: Not sold
- Trade-off: Risk damage for a module, spend scrap on an upgrade or risk combat for an item.
- Situation and choices: [Approved in T131](../design/encounters.md#derelict-tender).

> **Owner comment:** _none yet_
