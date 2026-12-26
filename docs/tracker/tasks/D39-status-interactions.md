---
id: D39
title: How should Stun and fractional damage work?
epic: E4
kind: decision
status: done
depends_on: []
version: beta
---

## Question

D27 fixes strength, targeting and duration. The [status rules](../../content/modules/README.md#status-effects) still mark the following interactions as undecided. Does a stunned shield stop absorbing damage? How do we handle 25% of a one-point shot, and does Vulnerable increase Overheat?

## Suggested answer

Pause a stunned module without draining power or erasing its charge. Its shield or drone has no effect until it recovers. Apply Weak and Vulnerable to weapon and drone shots before shields and plating. Leave Overheat unchanged. Carry fractional damage to the next hit on that ship, so four one-point hits deal three under Weak or five under Vulnerable. Let the two modifiers cancel each other when both apply. Clear all effects after battle.

## Decision

everything suggested is good, except fractional damage. For now just round, so 25% on a 1 point shot has no effect
