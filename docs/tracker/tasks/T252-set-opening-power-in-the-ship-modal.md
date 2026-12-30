---
id: T252
title: Set opening power in the ship modal
epic: E9
kind: build
status: todo
depends_on: [T253]
version: beta
---

## Goal

Show ship stats and let the player prepare the next fight in the ship modal.

## Requirements

Show energy produced and drawn, the surplus or shortfall and how much each module draws from its reactor. Let the player adjust allocations outside combat with the same limits as battle, including demand above generation when storage allows. Update totals immediately and use T253’s saved settings.

## Done when

Test balanced and excess demand, multiple reactors and a loadout change. In the browser, change power, reopen the panel and start a fight. Capture the breakdown and matching opening controls before combat advances. Run npm test and npm run typecheck.
