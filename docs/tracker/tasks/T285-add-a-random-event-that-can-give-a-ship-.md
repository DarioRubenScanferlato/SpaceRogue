---
id: T285
title: Add a random event that can give a ship upgrade
epic: E5
kind: build
status: todo
depends_on: [T262]
version: beta
---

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
