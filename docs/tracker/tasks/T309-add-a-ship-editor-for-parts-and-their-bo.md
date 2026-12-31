---
id: T309
title: Add a ship editor for parts and their bonuses
epic: E10
kind: build
status: todo
depends_on: [T303]
version: beta
---

## Goal

You can put any ship parts on a generated ship, see how it looks and read every bonus they give.

## Requirements

- Owner request (2026-12-31): "Add a ship editor that lets me visualize the procedural generation with different ship parts and list any bonus obtained from them".
- It is part of the progress page (`npm run tracker`), on the Ships page. It is not in the game and changes no run.
- Choose the seed, hull shape, starting colour and at most one ship part of each type. Each can be changed or removed.
- The ship is drawn by the game's own art and rules, with its deck cells, so it looks as it would in a run.
- List each chosen part's bonus and the cells it adds, then the totals, including what the hull itself gives, such as health.
- Read the parts from the game's content, so the ten new ones (T306) appear without changing the editor.
- Suggested: also let you browse the generator's wings, drives, cockpits and markings that no part uses yet, marked as having no bonus.

## Done when

- A test checks that the editor offers every ship part in the game.
- In the browser, build a ship with a part of each type that has one, swap one and remove one. The drawing and the bonus list follow. Include screenshots.
- Run `npm test` and `npm run typecheck`.
