---
id: D20
title: A weapon short of energy
epic: E3
kind: decision
status: done
depends_on: []
version: alpha
---

## Question

In `combat.md` you wrote that energy is shared in proportion when it is short. In D09 you wrote that a weapon waits at full charge and fires as soon as it can pay. A weapon that pays while it charges has paid once it is full. Which do you mean?

## Suggested answer

A suggestion, not settled. Change it as you like.

A weapon pays as it charges. When energy is short, every module gets its share and charges more slowly. Nothing waits at full charge.

## Decision

A weapon pays as it charges. When energy is short, every module gets its share based on allocation and charges more slowly. When the weapon/module fires/activates, they expend the energy they stored while charging, and go back to 0 charge, and then they start recharging.
