---
id: T27
title: Assign modules to reactors
epic: E4
kind: build
status: done
depends_on: [T09, T20, D10]
version: alpha
---

## Goal

With several reactors, each module draws from one.

## Requirements

- Assign at the port; show it on the grid.
- One reactor's spare energy can't power another's modules.

## Done when

- Tests with two reactors, one empty.
- Played in a browser.

## Progress log

- 2026-12-24, `main` (not committed): started.
- 2026-12-24, `main` (not committed): at a port or rest stop, a button on a module moves it to the next reactor; the grid and the fight show the reactor numbers. Unplugged modules take the reactor with most to spare. Tested with two reactors, one empty. `npm test` (197) and typecheck passed; bought a second reactor and reassigned a weapon in headless Chrome.
