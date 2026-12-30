---
id: D58
title: Choose the Plasma weapons and how their charge works
epic: E4
kind: decision
status: done
depends_on: []
version: beta
---

## Question

Which Plasma weapons should the beta have, and how does their stored charge behave? T245 builds nothing until you answer, because no variant is approved yet.

**Variants.** All store the energy you give them and fire when you press Release.

- **Lance:** damage only, 1 per 2 stored energy, cap 16. A full store hits for 8 through one plate reduction, so waiting pays.
- **Scatter:** one shot per 4 stored energy, 2 damage each, cap 16. Good at breaking shields when charged, weak against plating.
- **Scorcher:** 1 damage per 4 stored energy plus one Overheat for each 4 stored, cap 12. Releasing early keeps Overheat running.

**Charge rules.**

1. At zero power, does the store hold, or drain? I suggest it holds.
2. Is there a smallest charge that can be released? I suggest 4 energy.
3. At the cap, does it stop drawing power? I suggest yes, so the reactor's output goes elsewhere.
4. Can you release while paused? I suggest yes, as other controls work while paused.
5. Is the charge lost when the fight ends? I suggest yes.

## Suggested answer

Build the Lance and the Scorcher first, with rules 1 to 5 as suggested. Leave the Scatter for later. All numbers are first drafts to tune.

## Decision

Build a few weapons and a starter, but balance them with respect to other weapons with a simulation
