# Boss modules that extend the grid

A proposal for T133, from P04 and [run start](run-start.md). It would replace the doubled bonus after a boss. Nothing here is in the game.

Choose one of three modules after a boss. The first attachment permanently extends the deck for this run (T133). Module effects and values are proposals.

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
