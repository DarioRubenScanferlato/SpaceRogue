---
id: T97
title: A link to the game on tasks that need testing
epic: E7
kind: build
status: done
depends_on: []
---

## Goal

Open the game straight from a task that asks you to play it.

## Requirements

- Playtests and finished work waiting to be tried show a link to the game, on the task's page and in the queue.
- The game's dev server always uses the same port.

## Done when

- A test for which tasks show the link.
- Seen in a browser.

## Progress log

- 2026-12-24, `main` (not committed): started.
- 2026-12-24, `main` (not committed): the link shows on playtests and on work in review that was checked in a browser; npm run dev is pinned to port 5173. Test added; npm test 256 passed, typecheck clean. Seen on P01 in headless Chrome. It links whether or not the game is running.
