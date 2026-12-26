---
id: T167
title: Keep long port bonus titles inside their cards
kind: build
epic: E9
status: done
depends_on: []
version: beta
---

## Goal

Port bonus titles stay inside their cards.

## Requirements

- "Blueprint: Ammo magazine" and "Item: Hair-trigger relays" run past the card edge at 1280 by 720.

## Done when

Played in a browser with the longest titles.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Titles now wrap and the description moves down under them. Typecheck and tests passed. Chrome seed 2 showed 'Blueprint: Sensor mast' on two lines inside its card; the longer item title was not seen.
