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

## Events that change your guns (T297)

Three owner-rated events. Exact values are in `src/content/`. Every outcome is fixed and shown before the choice.

- **Vow of one gun** tunes one fitted gun. A vowed hit is rounded to the nearest whole point. Every other weapon is packed into the hold, so the vow is only offered when the hold has room for them. For the rest of the run no other weapon can be fitted, and the vowed gun can be moved and turned but not removed, packed or sold. Station rewards don't offer weapons to a vowed ship.
- **Loaned legend** lends a Legendary module the ship doesn't have and has deck for. Backdraft is the only one today. The loan is paid off at any shop. Until then it can be moved or packed, but not sold, upgraded, fused or handed over at a toll. Clearing the act's station collects an unpaid one, so it can be used in that fight.
- **The grafting table** grafts one trait on to one weapon, once per weapon. The maximum hull it takes doesn't come back. A graft stays with the gun through packing, moving and fusing.
  - **Splinter**: each volley also hits, at once, every enemy ship and drone it isn't aimed at, for half the volley's per-shot damage, at least 1. Shields and plating still apply, and these hits are not evaded.
  - **Leech**: the grafted gun's own kill of a ship or drone repairs hull.
  - **Spark**: the gun starts each fight charged.
- Each is met only by a ship that can take it up, as with the [deck events](#events-that-reshape-the-deck-t296).
- A module keeps what has happened to it (kills, doubling, grafts and loans) when it is moved or packed. Before T297 it kept only its upgrades.

