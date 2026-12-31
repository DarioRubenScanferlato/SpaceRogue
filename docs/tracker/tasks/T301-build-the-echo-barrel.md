---
id: T301
title: Build the Echo barrel
epic: E7
kind: build
status: done
depends_on: [D63]
version: beta
---

## Review brief

The **Echo barrel** is in beta shops: Rare, two cells, 40 credits, 12 energy over 8 seconds (D63). It charges, then repeats the last volley another of your guns fired, at its own target, and pays that volley’s ammo again. Its row in a fight says what it will repeat.

- Until another gun has fired, it waits with its charge. If it is already charged, it answers that gun at once.
- It copies the volley as fired. Boosters beside it that add damage do nothing for it.
- It can’t be upgraded, fused or take the vow.

**Strength in the simulator** (paired Act 1 fights, one starting gun plus a second gun): nothing far too strong. **It is weak for its price.**

| Second gun behind a Rail driver | Fission core: hull lost | Deep-well core: hull lost |
| --- | --- | --- |
| None | 10.8 | 10.8 |
| Echo barrel (40 credits) | 8.7 | 7.8 |
| Pulse laser (a starting gun) | 9.8 | 8.7 |

Behind a slow, heavy gun it beats an ordinary second gun. Behind the other four starting guns it does about the same or worse, and behind a Pulse laser on the Fission core it wins 80% against 90%.

### Questions

1. **It is weak for 40 credits** unless the gun beside it hits hard and slowly. Make it cheaper or quicker? Suggested: 6 seconds and 9 energy, the same draw of 1.5 a second.

![The Echo barrel in a shop](../../design/pictures/t301-shop.png)
![Waiting for another gun](../../design/pictures/t301-waiting.png)
![Repeating the Rail driver](../../design/pictures/t301-repeats.png)

## Goal

The Echo barrel you rated 4 is playable.

## Requirements

- Build [Echo barrel](../../content/modules/weapons.md) as written, with the energy D63 settles: Rare weapon, `##`, 40 credits. It charges, then repeats the last volley another weapon fired, and pays that volley's ammo.
- Recheck its verdict, rating, flags and comments first (T261). Mark it “In game” and run `npm run docs`.
- Add it to the scarce module list.

## Done when

- It is playable in beta, with fixed-seed tests of its effect and limits.
- The simulator runs with it, and the brief reports anything far too strong or too weak.
- The brief has in-game screenshots.
- `npm test` and `npm run typecheck` pass.

## Owner note

Yeah make it 30 credits

## Progress log

- 2026-12-31: started on `development`. The card reads Approved, rating 4, no comment. D63 settles 12 energy over 8 seconds.
- 2026-12-31: built it. The battle keeps the last volley another gun fired (`src/game/battle.ts`). Seeded campaign tests moved to new seeds because the shop pool grew.
- Verified: `npm test` (1020 passed), `npm run typecheck`, `npm run docs`; shop and fight played in muted headless Chrome; paired Act 1 fights in the simulator. Not checked: a whole run by hand, and behind a later-act or ammo gun.
- 2026-12-31: owner note: price 30 credits, on `development`.
- 2026-12-31: the Echo barrel costs 30 credits (was 40), in `src/content/modules/weapons.ts`, its test and its catalogue entry. `npm test` 1028 passed, `npm run typecheck` clean, `npm run docs` run. The 12 energy over 8 seconds is unchanged; the card's other suggestion (6 seconds, 9 energy) was not taken. Not checked: the shop screen again, since only the price number changed.
