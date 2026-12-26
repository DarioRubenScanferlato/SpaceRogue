---
id: D12
title: Battle edge cases
epic: E3
kind: decision
status: done
depends_on: []
version: alpha
---

## Question

What happens when fuel runs out mid-battle? How is part of a unit of fuel counted? What if the player has no weapon, or neither side can hurt the other? Which shot resolves first on a tie?

## Suggested answer

A suggestion, not settled. Change it as you like.

- With no fuel a reactor stops producing; stored energy can still be spent.
- Fuel burns in proportion to energy produced. A whole unit is taken as each one starts.
- The port warns when you leave without a weapon.
- A battle that reaches 3 minutes counts as lost.
- The player's shot resolves first.

## What you've said so far

Nothing yet, apart from the modules page, where the tie rule already reads: the player's shot resolves first.

## Decision

- With no fuel a reactor stops producing; stored energy can still be spent. But the player is screwed if they don't win the fight with the remaining energy, and if the rewards don't include fuel.
- The port warns when you leave without a weapon.
- If no side can hurt the other, battle ends with no rewards
- The player's shot resolves first.
