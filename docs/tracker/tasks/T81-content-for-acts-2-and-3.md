---
id: T81
title: Basic content for acts 2 and 3
epic: E6
kind: build
status: todo
depends_on: [T80, T162, T171]
version: beta
---

## Goal

Acts 2 and 3 have enemies, events and bosses of their own.

## Requirements

- Balance the challenge ratings across the three acts, as your enemy review comments ask.
- Content as D25 says.

## Done when

- Every act can be played through.
- `npm run sim` reports each act.

## Owner note

Don't add new enemies from the catalogue. We will rework enemies to be created with procedural generation. We just have to tweak the generation to be balanced for acts 2 and 3. Add the correct dependency to this task

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Not built. Acts 2 and 3 need new enemies and bosses, and new content needs your approval before art or code.
- 2026-12-26, `main`. Use the procedural enemy pilot after review. Balance generated factions for later acts instead of adding catalogue enemies.
