---
id: T164
title: Show damage on generated hulls
epic: E8
kind: build
status: in_review
depends_on: [D44]
version: beta
---

## Review brief

Damage adds up to sixteen seeded scorch marks and embers outside the deck. Repairs clear the newest marks first. Compare the undamaged ship with the same ship at 4 of 20 hull after taking fire.

Can you read the damage without losing sight of the equipment? Repair cleanup still needs a browser check.

![Before damage](../../design/pictures/t160-start.png)

![The same fighter at 4 of 20 hull after taking fire](../../design/pictures/t164-damage.png)

## Goal

Ships show their damage.

## Requirements

- As D44 approves.

## Done when

Played in a browser on compact and wide hulls.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Generated hulls now show seeded scorch marks and embers in proportion to lost hull, up to 16, on solid plating outside the deck; repairs clear the newest first. It shows in port, rest and battle, and repaints during a fight. Typecheck and 505 tests passed. Checked in Chrome at a forced 80% loss on two hulls; did not watch it build up in a real fight.
