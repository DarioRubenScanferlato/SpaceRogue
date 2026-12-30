# Boss modules that extend the grid

T181 implements the T133 choice after clearing either of the first two stations. The third ends the run. Preview any module, cycle through valid positions, rotate and confirm, or cancel to compare another. The campaign simulator takes the Keel bunker when it fits. The simple run pilot skips the choice.

The structural collar can widen the body between the tail and nose within the central 24 pixel rows. It leaves at least one full cell between the deck and the detached weapon bays. The ordinary expansion limit still applies to bought cells. The support and new slots remain after moving, packing or selling the reward. Values are provisional.

At the reward port after Act 1 or 2, offer all three modules together. Choose at most one. This replaces the entire doubled bonus offer. Keep the starting port bonus unchanged. The [three exits](hyperjump.md) already lead to the same reward port, whether the player won a fight or paid for passage. Preserve that route rule when implementing T181. The first attachment permanently extends the deck for this run (T133). Module effects and values are proposals.

| Module | Shape | What it does |
| --- | --- | --- |
| Outrigger battery | `##` | A weapon: 4 damage every 5 seconds for 8 energy |
| Keel bunker | `###` | A cargo bay holding 40, and 4 maximum hull |
| Vane reactor | `##/#.` | A reactor: 2 energy a second, cap 8, 1 fuel every 8 seconds |

## First attachment

Preview the new footprint and rotate it in quarter turns. Every occupied square creates one new cell. At least one shares an edge with the main deck. Corner contact alone fails. Reject overlaps, protrusion onto thin wings and any bridge across the isolated weapon bays. If the hull is full, the reward brings its own structural support along the outside edge.

Confirm the highlighted position before adding cells. Cancelling the preview changes nothing. Declining all three remains possible.

## Full deck example

Each # is occupied. B marks the two new battery cells. The middle and right drawings are alternative first placements.

```text
Full      Across the top    Rotated on the right
....      .BB.              .....
####      ####              ####B
####      ####              ####B
```

The same rule gives the bunker three cells in a line. The reactor adds three in an L. The empty corner of the L grants no cell.

## After attachment

The ship owns the new cells. At a port or rest stop the battery can move to any legal pair, rotate or go into cargo under the usual space rules. Selling it at a shop leaves both cells too. Moving or reinstalling never creates a second extension. Carry the original footprint through later acts.

For example, pack two adjacent modules in the bottom row, move the battery into their place, then fit a different two-cell module M above. The original top pair stays exactly where it was placed.

```text
Attached    Battery moved    Pair reused
.BB.        .++.             .MM.
####        ####             ####
####        #BB#             #BB#
```

Here + marks a vacant, permanent cell. Ordinary restrictions on cargo capacity, power and legal departure still apply.

## Placement examples for T181

The bunker can span three consecutive cells above a full deck. Rotate it once for a vertical strip. The L-shaped reactor has four orientations. Here V marks the cells it adds and # marks the original deck.

```text
Above       Right side    Invalid corner
.VV.        ####V         ....VV
.V..        ####VV        ....V.
####                      ####..
####                      ####..
```

The left example has one shared edge. The right example touches only at a corner, so confirmation is disabled. None of the three drawings fills the missing corner of the L. Preview and cancellation leave the deck, inventory and reward choice unchanged. After confirmation a second attachment in the next act may use the extended edge, but the first module cannot grant its cells again.
