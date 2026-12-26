---
id: D36
title: How should a fight divide starting power?
epic: E4
kind: decision
status: done
depends_on: []
version: beta
---

## Question

T106 asks how to improve the cheapest-first opening from T102. Should each reactor spread power among weapons or focus on getting one shot away early? During combat, upkeep already runs first and charging modules divide a shortfall in proportion to demand.

## Suggested answer

Try spreading power. Give each energy weapon 0.5 energy per second in turn until all are fully supplied or the generation budget runs out. Resolve ties by seed. With 2 energy per second and weapons needing 1.5 and 2, both start at 1. The alternative is to fully supply the gun that can fire soonest, then give the rest to the next gun. Either way, keep existing reactor assignments, other module priorities and manual control over stored energy.

## Decision

spreading power by 0.5 sounds good
