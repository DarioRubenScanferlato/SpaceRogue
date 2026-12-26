---
id: T03
title: Browser verification skill
epic: E1
kind: build
status: done
depends_on: [T02]
version: alpha
---

## Goal

A project skill that launches the game and checks it in a browser, as AGENTS.md asks once the game runs in one.

## Requirements

- Use pstack's `create-verification-skill`.
- Cover ship pick, port and travel.

## Done when

- The skill is in the repository.
- A fresh agent can follow it to play a run to the boss.

## Progress log

- 2026-12-24, `main` (not committed): added `.claude/skills/verify-spacerogue/`, written after pstack's `create-verification-skill`. A fresh agent followed it from the ship pick to the boss, through a rest stop and a shop. It found that the helper lost track of the run after exploring; fixed with `game.do`, checked on the same seed.
