---
id: T210
title: Add the Passenger, Drift trader and Derelict tender events
epic: E5
kind: build
status: todo
depends_on: []
version: beta
---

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
