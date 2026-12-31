---
id: T307
title: Give ship parts from particular events
epic: E10
kind: build
status: todo
depends_on: [T303, T304]
version: beta
---

## Goal

Some events can give a ship part, so station bosses are not the only source.

## Requirements

- Owner request (2026-12-31): parts come "after a boss, or in particular events".
- Build the events approved in T304, on their terms. Recheck their verdicts and comments first.
- The one-per-type limit and replacement work as they do at a station. The player sees the part and what it replaces before paying or accepting, and can decline.

## Done when

- Fixed-seed tests cover each event: taking the part, declining, replacing one, and a cost that can't be paid.
- In the browser, play one such event through, with screenshots.
- Run `npm test`, `npm run typecheck` and `npm run docs`.
