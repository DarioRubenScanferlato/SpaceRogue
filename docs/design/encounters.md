# Events beyond resource swaps

The owner approved all three encounters in T131. Implementation is pending. Numbers are first drafts.

Every offer shows its terms before the choice, and every one can be turned down at no cost.

## Passenger

A courier asks for passage to a marked node two to four layers ahead.

| Choice | Outcome |
| --- | --- |
| Take them | They fill 6 cargo units. Arriving pays 30 credits and one random item |
| Ask for money up front | 10 credits now, 10 on arrival, no item |
| Refuse | Nothing |

**Failure cases.** The marked node is only chosen from nodes reachable from here. Taking a path that can no longer reach it puts the passenger off at the next shop with no pay, and the map warns before that jump. Without 6 free cargo units the first two choices are greyed out with the reason.

## Drift trader

A one-ship merchant with two exotic things: things shops don't stock. No re-roll, no selling.

| Choice | Outcome |
| --- | --- |
| Buy a module | One rare module at list price |
| Buy an item | One rare item at list price |
| Leave | Nothing |

**Failure cases.** With no room for the module it is packed as cargo; with no room for that, the offer says so and can't be bought.

## Derelict tender

| Choice | Outcome |
| --- | --- |
| Cut out a module | A random common or uncommon module. 25%: also 4 hull damage |
| Salvage its workshop | One free upgrade on a module you choose, for 4 scrap |
| Strip the cabins | A random item. 30%: a challenge 2 fight first, and the item follows if you win |

**Failure cases.** The upgrade choice is greyed out with no module below the upgrade limit or too little scrap. Damage that would destroy the ship is shown as a warning on the button.

## Open questions

- Which of the three first?
- Should the passenger's node be any kind, or only shops and rest stops?
