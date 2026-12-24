# Random events

Proposed random events: situations with an uncertain outcome, found at event nodes. Entries follow the [proposal format](README.md#proposal-format).

Besides the common fields, each event describes the situation, the player's choices, and each choice's possible outcomes with their odds.

Events are not sold, so each entry's cost is "Not sold". Every number is a first guess for playtesting.

## Assumed mechanics

Shared mechanics, such as trade goods and maximum hull, are defined once in [modules](modules.md#assumed-mechanics). These apply to events only:

**Odds are seeded.** Each outcome is rolled with the run's seeded generator when the player makes the choice. The odds of a choice add up to 100%.

**Unaffordable choices.** A choice the player can't pay for (fuel, credits, ammo or cargo space) is shown but can't be picked, as AGENTS.md requires. Leaving is always possible.

**Battles from events.** Some outcomes start a battle with an enemy from [enemies](enemies.md). It plays like a battle node and gives that enemy's normal rewards.

**Module rewards.** An outcome that gives a module offers one random later-tier module of the stated type. If it doesn't fit on the grid, the player can turn it down. Whether the player can replace or sell a module is not settled.

**Fuel to hold position.** Some choices cost fuel to keep the ship steady while working. This is an event cost, separate from travel.

## Events

### Silent freighter

- Status: Proposed
- Cost: Not sold
- Trade-off: Boarding risks hull for credits and fuel; stripping the hull is safe but costs fuel.
- Situation: A freighter drifts with its lights off and doesn't answer hails.
- Choices:
  - **Board it.** 60%: +12 credits and +5 fuel. 40%: a trap; fight a [Scrap skiff](enemies.md#scrap-skiff).
  - **Strip the hull from outside.** Costs 2 fuel. 100%: +8 credits.
  - **Leave.** Nothing happens.

> **Owner comment:** _none yet_

### Ion squall

- Status: Proposed
- Cost: Not sold
- Trade-off: Flying through risks hull for a chance at a charged reactor; going around costs fuel.
- Situation: An ion storm lies across the route to the next node.
- Choices:
  - **Fly through.** 40%: lose 4 hull. 30%: the reactor soaks up charge; your next battle starts with stored energy at the cap. 30%: nothing happens.
  - **Go around.** Costs 4 fuel. 100%: nothing else happens.

> **Owner comment:** _none yet_

### Fuel peddler

- Status: Proposed
- Cost: Not sold
- Trade-off: Cheaper fuel than at a port, for credits or ammo, limited by cargo space.
- Situation: A tanker pilot sells fuel cheap and asks no questions.
- Choices:
  - **Buy.** 100%: up to 15 fuel at 1 credit for every 2 units, rounded up, as much as cargo space allows.
  - **Haggle.** 50%: up to 15 fuel at 1 credit for every 3 units, rounded up. 50%: the pilot takes offence and leaves.
  - **Swap ammo.** 100%: trade ammo for fuel one for one, up to 15.
  - **Leave.** Nothing happens.

> **Owner comment:** _none yet_

### Ore-rich asteroid

- Status: Proposed
- Cost: Not sold
- Trade-off: Fuel and hull risk for ore, which takes cargo space until a shop buys it.
- Situation: A cracked asteroid shows veins of metal ore.
- Choices:
  - **Mine it fast.** Costs 3 fuel. 70%: +8 ore. 30%: a loose rock hits the hull; lose 4 hull and get +3 ore.
  - **Mine it carefully.** Costs 5 fuel. 100%: +8 ore.
  - **Leave.** Nothing happens.
- Ore is trade goods. Ore that doesn't fit in cargo space is left behind.

> **Owner comment:** _none yet_

### Sealed crates

- Status: Proposed
- Cost: Not sold
- Trade-off: Credits for cargo space held until the next shop, with a hull risk either way.
- Situation: A courier at a beacon asks you to carry 8 sealed crates to the next shop.
- Choices:
  - **Carry them.** Needs 8 free cargo space. The crates fill it until you reach a shop, where you get 24 credits. 75%: nothing else. 25%: the crates are contraband, and the enemy at your next battle node has 5 more hull.
  - **Open them.** Needs 8 free cargo space for a moment. 50%: 10 ammo and 6 credits inside; the crates are dumped and there is no fee. 50%: a trap; lose 3 hull and get nothing.
  - **Refuse.** Nothing happens.

> **Owner comment:** _none yet_

### Stranded pilot

- Status: Proposed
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
- Cost: Not sold
- Trade-off: A free weapon, paid for with a hull risk or with fuel spent to make it safe.
- Situation: A wreck holds an intact weapon rack, wired with charges.
- Choices:
  - **Grab it fast.** 65%: gain a later-tier weapon. 35%: the charges go off; lose 6 hull and get nothing.
  - **Disarm it.** Costs 4 fuel. 90%: gain a later-tier weapon. 10%: lose 3 hull and get nothing.
  - **Leave.** Nothing happens.

> **Owner comment:** _none yet_

### Toll gate

- Status: Proposed
- Cost: Not sold
- Trade-off: Pay in credits, fight and pay in hull, or run and pay in fuel with a hull risk.
- Situation: Raiders block the lane and demand 15 credits.
- Choices:
  - **Pay.** Costs 15 credits. 100%: they let you through.
  - **Refuse.** Fight a [Corsair cutter](enemies.md#corsair-cutter).
  - **Run for it.** Costs 5 fuel. 60%: you get away clean. 40%: lose 4 hull on the way out.

> **Owner comment:** _none yet_

### Dead star

- Status: Proposed
- Cost: Not sold
- Trade-off: A slingshot can save a jump's fuel at a hull risk; skirting the well costs a little fuel.
- Situation: A collapsed star bends the lane around it.
- Choices:
  - **Slingshot around it.** 60%: your next jump costs no fuel. 40%: the hull strains; lose 3 hull, and the next jump costs normal fuel.
  - **Skirt the well.** Costs 1 fuel. 100%: nothing else happens.

> **Owner comment:** _none yet_

### Research outpost

- Status: Proposed
- Cost: Not sold
- Trade-off: More energy for the rest of the run in exchange for faster fuel burn, with a chance of losing energy cap instead; or fuel for credits.
- Situation: Scientists offer to tune your reactor in exchange for test data.
- Choices:
  - **Let them tune it.** 70%: total reactor output +0.5 energy a second for the rest of the run, but reactors burn fuel faster (seconds per fuel × 0.8). 30%: botched; -2 energy cap for the rest of the run, and they pay you 10 credits.
  - **Sell them sensor logs.** Costs 2 fuel. 100%: +10 credits.
  - **Leave.** Nothing happens.

> **Owner comment:** _none yet_
