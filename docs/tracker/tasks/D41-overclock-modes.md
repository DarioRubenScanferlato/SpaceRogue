---
id: D41
title: Which built-in overclock modes should we test?
epic: E4
kind: decision
status: done
depends_on: []
version: beta
---

## Question

Redline lance was rejected and will stay out. Should the [Surge lattice](../../content/modules/shields.md#surge-lattice) be the first beta shield with a built-in overclock? It holds three shield points. Normally it restores one point every eight seconds for four energy. Overclock restores one every four seconds for eight energy, costing one hull every third overclocked point. Should switching modes affect the current recharge or the next one?

## Suggested answer

Try the shield by itself. Switch at the start of the next charge cycle so a last-second toggle cannot avoid the cost. Show the pending mode and keep the count of overclocked points when switching.

## Decision

Try the shield by itself. Switch at the start of the next charge cycle so a last-second toggle cannot avoid the cost. Show the pending mode and keep the count of overclocked points when switching.
