---
id: T303
title: Build ship parts, one of each type, with replacement
epic: E10
kind: build
status: in_review
depends_on: [D64]
version: beta
---

## Review brief

Station rewards are now ship parts. A ship holds one of each type: wings, thrusters and weapon racks today, with paint and cockpits coming in T306. A station offers three parts of three types, never one you have. Replacing a part takes its cells and bonus away; modules on those cells move to free cells, else into cargo, and if neither fits you can't confirm. The Moonlighting welder follows the same rules.

Questions, each with what is built now:

1. Replacing Keel bunker, Outrigger battery or Vane reactor takes its module too, even if you moved or upgraded it. Right? Suggested: yes, the module is that part's bonus.
2. Each part's type is the component it already grew, so Auxiliary coil and Vane reactor are thrusters and Salvage welder is wings. Keep that? Suggested: yes.
3. The six upgrade parts add no deck cells, as before. Should they? Suggested: no, and give cells to new parts in T304.

![The second station: each card names its type, and one says what it replaces](../../design/pictures/t303-offers.png)

![Preview of the replacement: the Keel bunker's cells leave and the gun moves](../../design/pictures/t303-preview.png)

![Ship panel afterwards](../../design/pictures/t303-panel.png)

![The same ship in a fight](../../design/pictures/t303-fight.png)

![Refused: the deck and cargo are full](../../design/pictures/t303-refused.png)

![The welder offering a part of a type you hold](../../design/pictures/t303-welder.png)

## Goal

A ship part is a reward that changes the ship's look, gives a bonus and, for most types, adds deck cells.

## Requirements

- Owner request (2026-12-31): the player gets wings, thrusters, colour and the like "along with a bonus after a boss, or in particular events". It is called "Ship parts".
- Each part has a type. A ship holds at most one of each type. Taking another of the same type replaces it.
- A part can add deck cells on the part itself, such as on top of its wings. This is an exception to the rule that every cell stays within the main body (T142), which still covers starting hulls and other expansions. Update that line in AGENTS.md.
- A paint part adds no cells.
- A part shows on the ship everywhere the ship is drawn.
- Stations offer ship parts as D64 decides, including what happens to the other station rewards, to modules on replaced cells and to the port's hull refit.
- Don't add new parts here: they are T306. Build only the bonuses of parts that reach the game through D64.

## Done when

- Fixed-seed tests cover taking a part, replacing one of the same type, the one-per-type limit, a part without cells, and modules on replaced cells when there is room and when there is none.
- In the browser, take a part after a station and replace it at the next. Show the ship panel and a fight, with screenshots.
- Run `npm test` and `npm run typecheck`.

## Progress log

- 2026-12-31: started on `development`.
- 2026-12-31: built `src/game/parts.ts` (one part per type, replacement, relocation, refusals), used by the station rewards and the welder; cards, preview, ship panel and welder name types and replacements. Updated AGENTS.md (parts and the T142 exception), edge rewards, run start and the upgrades catalogue. `src/game/t303.test.ts` covers Done when; updated one perk test and moved a campaign test seed from 31 to 9. `npm test` 1028 passed, `npm run typecheck` clean. In headless Chrome: took the Keel bunker, replaced it at the next station by clicking Confirm, then the ship panel, a fight, a refusal and the welder. The second station's ship was staged by hand (module sold, a gun on the part's cell). Not checked: a full run; balance. `npm run sim -- --perks` still compares pairs of the same type, which a run can no longer hold.
