---
id: D10
title: Reactors and module assignment
epic: E3
kind: decision
status: done
depends_on: []
version: alpha
---

## Question

Does each reactor keep its own stored energy, cap and battle-start energy? Who assigns a module to a reactor, and can that change in a battle? Which reactor gets an item's energy bonus?

## Suggested answer

A suggestion, not settled. Change it as you like.

Each reactor keeps its own store. The player assigns modules at a port and the assignment is fixed in battle, so power on or off stays the only control. An energy bonus applies to every reactor.

## Decision

Generally stats are fixed, but reactors can be upgraded or benefit from other bonuses. Stored energy after a fight doesn't carry into the next fight. Each fight starts with energy based on the reactor starting energy, and the energy immediately starts being allocated to consumer modules.
