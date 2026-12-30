---
id: T292
title: Try dark glass on Power at the space port
epic: E9
kind: build
status: todo
depends_on: [T264]
version: beta
---

## Goal

Let the dock show through the Power panel while the ship, numbers and controls stay easy to read. The owner accepted this one-screen direction in T264.

## Requirements

- Apply the [T264 treatment](../../design/dark-glass.md) to Power at the space port. Use the navy tint at 81.5%, thin lit edge, darker wells and dimmed scenery. Keep type solid, with no text glow or background blur.
- Hide the underlying shop controls while Power is open and keep them out of reach. Restore them on exit. Preserve the existing power controls, keyboard behaviour and game rules. T274 and T275 cover the energy controls separately.
- Keep Inventory, combat, shop cards and other locations visually unchanged.

## Done when

- In the browser, compare before and after on bright and dark docks, including a two-reactor ship. Check contrast and include screenshots at play size.
- Adjust power, switch tabs, close with Escape and reopen. Check that the setting survives, the shop is restored and clicks never pass through the panel.
- Run `npm test` and `npm run typecheck`.
