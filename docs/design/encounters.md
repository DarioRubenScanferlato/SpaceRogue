# Events beyond resource swaps

The owner approved all three encounters in T131, and T210 built them. Numbers are first drafts.

As built (T210): the passenger's stop is named at the top of the map and labelled on its node, and a jump that would miss it is marked. "Common or uncommon" means the rarity in `docs/content/modules/`. The wreck's module and ship mod stay hidden until chosen. The trader's stock and price are shown first. A guarded cabin fight uses the hardest ordinary rating of the act.

Every offer shows its terms before the choice, and every one can be turned down at no cost.

## Passenger

A courier asks for passage to a marked shop or rest stop two to four layers ahead.

| Choice | Outcome |
| --- | --- |
| Take them | They fill 6 cargo units. Arriving pays 30 credits and one random ship mod |
| Ask for money up front | 10 credits now, 10 on arrival, no ship mod |
| Refuse | Nothing |

**Failure cases.** The marked node is only chosen from nodes reachable from here. Taking a path that can no longer reach it puts the passenger off at the next shop with no pay, and the map warns before that jump. Without 6 free cargo units the first two choices are greyed out with the reason.

## Drift trader

The owner specified exclusive pre-upgraded modules and a two-mod bundle from approved stock (T210). No re-roll, no selling.

| Choice | Outcome |
| --- | --- |
| Buy a module | One pre-upgraded module at list price |
| Buy a bundle | Two different approved ship mods at their combined list price |
| Leave | Nothing |

**Failure cases.** With no room for the module it is packed as cargo; with no room for that, the offer says so and can't be bought.

## Derelict tender

| Choice | Outcome |
| --- | --- |
| Cut out a module | A random common or uncommon module. 25%: also 4 hull damage |
| Salvage its workshop | One free upgrade on a module you choose, for 4 scrap |
| Strip the cabins | A random ship mod. 30%: a challenge 2 fight first, and the ship mod follows if you win |

**Failure cases.** The upgrade choice is greyed out with no module below the upgrade limit or too little scrap. Damage that would destroy the ship is shown as a warning on the button.

## Open questions

- Owner decision (T210): only shops and rest stops.

## Events that reshape the deck (T296)

Four owner-rated events. Exact values are in `src/content/`.

- They are only met by a ship that can take them up. Otherwise another event takes their place on arrival.
- **Foundry twins** joins two fitted guns. The one with more cells keeps its footprint and the other comes off the deck. The pair charges once, with both energy and ammo costs and the slower cooldown, then fires one volley after the other at the same target. A draw rate that isn't a multiple of 0.5 rounds the energy up (D63). Plasma guns, growing guns, the Last gun and twins already made can't be joined, and a twin can't be upgraded.
- A **welded** or **workshop** cell is gone for the run. No module goes there, and a deck extension never brings it back.
- **Sealed gallery** shows a Rare module first. The player picks the two cells, and only those that still leave room for the module are offered.
- The **crate** must be on the deck when the act's station is cleared. Its three new cells are placed at the next port, after the act reward. It is not met in Act 3.
- The **tinker** counts fights won. On the third, the player picks a module to upgrade. A win at a station pays it at the next port.
