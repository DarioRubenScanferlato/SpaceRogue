---
id: T285
title: Add a random event that can give a ship upgrade
epic: E5
kind: build
status: in_review
depends_on: [T262]
version: beta
---

## Review brief

A new event, the **Moonlighting welder**, can give one of the six ship upgrades between stations. The upgrade is named before you choose, and your ship is shown with it fitted.

- **Pay 45 credits:** fitted.
- **Hold the torch:** half the time it is fitted free, half the time you lose 6 hull and get nothing.
- **Move along.**

A ship with every upgrade sees both offers greyed out with "You have every upgrade".

![The offer, paying, the upgrade in the ship panel, too few credits, and the torch going well and badly](../../design/pictures/t285-welder.png)

**How much it changes a run.** 900 simulated three-act runs per row, on the same maps.

| | Met it | Upgrades a run | Wins |
| --- | --- | --- | --- |
| In the game, walking past | 15% | 0.00 | 8.3% |
| In the game, paying or holding the torch | 15% | 0.09 | 8.3% |
| Every event is the welder, walking past | 100% | 0.00 | 5.9% |
| Every event is the welder, paying or holding the torch | 100% | 2.87 | 11.3% |

So it matters when you meet it and barely shows across all runs. The simulated player spends its credits at shops and almost never has 45, so this says little about the paid choice for you.

The event has no picture of its own until you approve it. Adding an event changes which events an existing seed draws. I changed three seeds in the simulator's tests for that reason.

The screenshots come from a copy of the game that starts at the event, not from travelling there.

### Questions

**Is 45 credits right?** Suggested: keep it and try it. It is more than a shop module (about 24 to 30) and you start with 40.

**Is an even chance against 6 hull right for the free choice?** Suggested: yes.

**Should the event be approved for a picture?** Set it in the [events catalogue](../../content/events.md). Suggested: approve.

Accepting this task keeps the event and its terms.

## Goal

A lucky or well-supplied run can get a ship upgrade between stations.

## Requirements

- Owner request (2026-12-30): "Add a random event with the option of giving a ship upgrade".
- The event has a choice that gives one of the ship upgrades in the game, and a way to leave.
- The price or risk makes two resources compete. Cost and odds are shown before the choice.
- An upgrade the ship already has is never given. Decide what a ship holding all of them sees.
- The upgrade grows its component on the hull, as at a station.
- Write the event in the beta's voice (T150) and list it in the events catalogue for review. It gets its own picture only after the owner approves it, as Under fire did.
- Ideas from T284 are used only once approved.

## Done when

- Tests cover each choice with fixed seeds, exactly enough of the price and one too little, and a ship that holds every upgrade.
- In the browser, play the event and take the upgrade. Include screenshots.
- A simulation says how much the event changes a run.
- Run `npm test` and `npm run typecheck`.

## Progress log
- 2026-12-30, `development`. Claimed. A welder event that sells or risks one of the six ship upgrades.
- 2026-12-30, `development`. Added the Moonlighting welder (beta only): perk event effect and terms, content, ship preview on the event screen, tests for each choice and boundary, `npm run sim -- --welder`. Changed three seeds in tools/sim tests, since a new event shifts draws. npm test and typecheck pass; played in muted headless Chrome from a scenario start. Not reached by travelling there; no picture until approved.
