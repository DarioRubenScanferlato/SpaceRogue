---
id: T210
title: Add the Passenger, Drift trader and Derelict tender events
epic: E5
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

The Passenger, Drift trader and Derelict tender are in the beta. A passenger takes six cargo and pays at a marked shop or rest stop, the trader sells one already-upgraded module or two ship mods, and the tender offers a module, an upgrade for scrap or a ship mod that may be guarded.

Do the offers feel worth taking at these first-draft numbers? One thing you should know: the starting ship here had only five free cargo, so it could not take the passenger without first making room. I suggest keeping the six-cargo price and seeing how often it blocks you in play.

![Passenger offer](../../design/pictures/t210-passenger.png)
![The passenger's stop on the map](../../design/pictures/t210-map.png)
![Drift trader](../../design/pictures/t210-trader.png)
![Derelict tender](../../design/pictures/t210-tender.png)

## Goal

Add the three encounters approved in T131, described in `docs/design/encounters.md`.

## Requirements

- Build all three: Passenger, Drift trader and Derelict tender, with their choices and lasting state.
- Follow each entry in `docs/content/` and the owner comment on it. Where a comment changes the entry, build the changed version and update the entry's text.
- Check the live code first. Don't add a `Rejected` or unreviewed entry.
- If an entry or comment needs a design choice it doesn't settle, ask the owner and carry on with the others.
- Mark what you add `In game`, keep reviews, ratings and comments, and run `npm run docs`.
- Art matches the procedural ships and stations.

## Done when

- All three can be met in a seeded run, and every choice and outcome works, including what happens later in the run and across acts.
- Tests cover each new effect, and `npm test` and `npm run typecheck` pass.
- The review brief has in-game screenshots of the new content.

## Progress log

- 2026-12-30, `main`. Started implementation.
- 2026-12-30, `main`. Added `src/game/encounters.ts`, three events in `src/content/events.ts`, their pictures, the map marker and arrival messages. Marked the entries `In game` and ran `npm run docs`. `npm test` 732 passed, typecheck clean, `npm run sim -- --runs` ran. In headless Chrome: each offer, taking the passenger (with more starting fuel cargo free, in a copy), buying the trader's module, and the map marker. Not played in the browser: arrival, the workshop's module list, the cabin fight. Those are covered by rule tests only.
