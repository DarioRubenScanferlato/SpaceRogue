---
id: T278
title: Build the chosen cockpit control panel pieces
epic: E9
kind: build
status: done
depends_on: [T277]
version: beta
---

## Goal

The controls take the first step towards a ship's cockpit.

## Requirements

- Build the pieces the owner picks on T277, with any changes written there. Ask if no choice is recorded.
- If T274 and T276 have chosen energy bars and hover buttons by then, the cockpit holds them. Don't redesign them here.
- Keep every control, key and reading working, including while a fight is paused. No change to combat rules.

## Done when

- In the browser, play a fight and open the ship panel with one and two reactors. Include screenshots before and after.
- Run `npm test` and `npm run typecheck`.

## Progress log

- 2026-12-30, `development`. Closed without implementation. The owner declined all the T277 proposals and asked to close the work for now. There are no selected pieces to build. Reopen with T277 if a design is chosen later.
