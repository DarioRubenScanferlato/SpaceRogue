---
id: D27
title: How the status effects work
epic: E4
kind: decision
status: done
depends_on: []
---

## Question

You asked for Slow, Brownout (your "hack"), Stun, Weak and Vulnerable. [Status effects](../../content/modules/README.md#status-effects) has proposed numbers.

1. Enemies have no reactor or energy. What does Brownout do to them?
2. Without targeting, which module do Slow and Stun hit?
3. Are the strengths and lengths right, and do effects stack?
4. Is the name Brownout fine?
5. Are these alpha or beta?

## Suggested answer

A suggestion, not settled. Change it as you like.

Accept the proposals on that page: Brownout slows all of an enemy's weapons by a quarter, Slow and Stun hit a random module, and nothing stacks. Weak and Vulnerable in alpha, the other three in beta.

## Decision

1. Enemies should have reactor and energy, we need to update the documentation!
2. Random for now, or all modules, or a specific pre-determined module (no effect if absent)
3. Lengths should depend by the items/modules. e.g. you can make a missile that deals 1 damage and slows 1 module for 2 seconds. Strengths look good. Stun, vulnerable, slow, and weak don't stack in value, but multiple applications sum their amount of time. Energy limiting is the only one that stacks, and you have to make sure each limiting effect is accounted for on its own, so you can have 2 effects applied at the same time, one for -0.5 e/s for 2 seconds, and another for -2 e/s for 1 sec.
- Let's keep them in beta

## Progress log

- 2026-12-24, `main` (not committed): your answer is in the status effects, combat and enemies docs, AGENTS.md and T83 to T87. T93 builds enemy reactors. You didn't mention the name, so Brownout stays. I took "keep them in beta" to mean all five effects and enemy reactors.
