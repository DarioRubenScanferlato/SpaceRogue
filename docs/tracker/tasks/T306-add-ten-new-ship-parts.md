---
id: T306
title: Add ten new ship parts
epic: E10
kind: build
status: todo
depends_on: [T303, T304]
version: beta
---

## Goal

The game has ten new ship parts to earn.

## Requirements

- Owner request (2026-12-31): "Add 10 new ship parts".
- Build the parts approved in T304. Recheck each one's verdict and comment first. If fewer than ten are approved, ask the owner before going on.
- Each has its own look, told apart from the others at the fight's pixel scale. Follow [the art style rules](../../design/art-style.md).
- Paint parts change the hull's colours and add no cells.

## Done when

- Tests cover each part's bonus and cells, and that each draws differently from every other.
- Compare the parts on matched starts with the simulator and report the figures.
- In the browser, show a sheet of all ten and a fight with several on one ship. Include screenshots.
- Run `npm test`, `npm run typecheck` and `npm run docs`.
