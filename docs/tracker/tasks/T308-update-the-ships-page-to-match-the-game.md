---
id: T308
title: Update the Ships page to match the game
epic: E10
kind: build
status: todo
depends_on: [T303]
version: beta
---

## Goal

The [Ships page](http://localhost:5180/#/wiki/docs/content/ships.md) tells you how ships look and grow in the game today.

## Requirements

- Owner request (2026-12-31): "update the ship doc page based on what we actually have in the game".
- Describe what is in the game when you do this task: hull shapes, starting colours, decks and starting equipment, then ship parts by type, what each gives, how you get one, replacement, and the port's hull refit.
- The text is generated from `src/content/docs.test.ts` (`npm run docs`). Take names, bonuses and cells from the game's content, so the page can't drift from it.
- The Ship lab and the "From starter to flagship" study on that page show made-up stats and ideas that aren't in the game (T248, T249). Take them off the page.
- Keep the lab's 26 bonus ideas on a design page: T248 closed with "we will revisit it later".

## Done when

- A test fails if a ship part in the game is missing from the page.
- In the browser, show the updated page, with a screenshot.
- Run `npm test`, `npm run typecheck` and `npm run docs`.
