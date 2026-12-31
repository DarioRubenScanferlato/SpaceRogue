---
id: D64
title: Decide how ship parts work
epic: E10
kind: decision
status: done
depends_on: []
version: beta
---

## Question

You described **Ship parts**: wings, thrusters, paint and so on, earned after a boss or in some events. Each changes the ship's look and gives a bonus, most add deck cells on the part, and a ship holds one of each type, which can be replaced. Five points are open.

**1. What happens to the nine station rewards you have now?** They are three modules (Outrigger battery, Keel bunker, Vane reactor) and six upgrades (Trim fins, Long barrels, Exhaust feed, Salvage welder, Auxiliary coil, Reactive plating). Each already grows wings, gun mounts or a drive on the hull.

- A. They all become ship parts with a type, and the ten new parts join them. A station offers only ship parts.
- B. They stay as they are, with no limit per type, and ship parts are offered beside them.
- C. Ship parts replace them and the nine are removed from the game.

The answer also covers the ten station upgrades awaiting your verdict in [batch 11](http://localhost:5180/#/approvals/batch-11).

**2. Which part types are there?** The generator can draw wings, drives, paint and cockpits, and the game also grows gun mounts.

**3. What does a station offer?** For example three parts of different types, including types you already have, shown as "replaces Gull Wings".

**4. What happens to modules on the cells of a part you replace?**

**5. Is the port's free hull refit (two cells, no bonus) a ship part?**

## Suggested answer

1. **A.** One system is easier to read, and two sets of wings on one hull would be confusing. The cost: you could no longer hold both Trim fins and Reactive plating, since both are wings. Batch 11 entries you approve get a type, or are dropped if none fits.
2. **Five:** Wings, Thrusters, Weapon racks, Paint and Cockpit, so ten new parts is two of each.
3. **Three parts of three different types**, never one you already have, and Skip stays. A part of a type you hold shows what it replaces.
4. The old part's cells and bonus leave with it. Its modules move to free cells, or else into cargo. If neither fits, you can't confirm, and the screen says why.
5. **No.** It stays as cells only.

## Decision

1. **A.** One system is easier to read, and two sets of wings on one hull would be confusing. The cost: you could no longer hold both Trim fins and Reactive plating, since both are wings. Batch 11 entries you approve get a type, or are dropped if none fits.
2. **Five:** Wings, Thrusters, Weapon racks, Paint and Cockpit, so ten new parts is two of each.
3. **Three parts of three different types**, never one you already have, and Skip stays. A part of a type you hold shows what it replaces.
4. The old part's cells and bonus leave with it. Its modules move to free cells, or else into cargo. If neither fits, you can't confirm, and the screen says why.
5. **No.** It stays as cells only.
