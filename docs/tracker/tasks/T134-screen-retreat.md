---
id: T134
title: Design screens and enemy escapes
epic: E4
kind: build
status: in_review
depends_on: [P04]
version: beta
---

## Review brief

A ten-damage hit would cost one screen point and deal one hull damage. A volley spends one point per projectile. Runners announce their countdown and divert power from weapons. Destroy them first for normal rewards. Escape gives no loot.

## Goal

Design screens and enemy escapes based on P04.

## Requirements

Propose a screen reducing hits to one and enemies shifting power to escape when hurt.

## Done when

Document damage ordering, escape signals, counterplay and reward outcomes for review.

## Owner note

Escaping enemies don't drop loot. Screens are just a mechanic that can be used by both players and enemies

## Needs from you

Both sides can use screens and escaping enemies drop nothing. Should a screen spend one point to let exactly one damage through to hull before ordinary shields, with piercing bypassing it? I suggest testing two points and letting regular runners start an eight-second escape at one-third hull. Guns charge at half speed and Stun or Brownout pauses escape. [Review examples](../../design/screens-and-escapes.md).

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Wrote the proposal in [screens-and-escapes](../../design/screens-and-escapes.md), with the examples the task asks for and open questions. Text only; nothing built. Needs your review.
- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Updated shared screens and zero-loot escapes with damage and timing examples. Proposal only. Typecheck and 513 tests passed. No gameplay or art change.
