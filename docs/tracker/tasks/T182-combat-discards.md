---
id: T182
title: Keep combat inventory read-only (superseded by D51)
epic: E3
kind: build
status: done
depends_on: [D48, D51]
version: beta
---

## Goal

Finish D48 discards from the pinned ship during active combat.

## Requirements

Confirm discards, use the live supplies and apply the item timing decided in D51. Preserve charge, targets, rewards and battle progress. Keep rearrangement unavailable.

## Done when

Check active and paused combat, loss of hull bonuses, last supplies, cancellation, escape and victory. Show screenshots and verify the HUD and post-battle inventory.

## Owner note

no, dont allow discards during combat

## Progress log

- 2026-12-27, `main`. Superseded by the owner’s D51 decision. Do not implement combat discards. The current ship panel already permits inspection only during fights. No further owner input needed.
- 2026-12-27, `main`. Closed as cancelled per the explicit owner note above. Original implementation spec retained for history only. No combat discard feature was built.
