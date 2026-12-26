---
id: T94
title: Sell the approved modules that need only data
epic: E4
kind: build
status: done
depends_on: [D08]
version: alpha
---

## Goal

From D08: the approved modules can be implemented. Start with those the rules already handle.

## Requirements

- Heavy screen, Flicker screen, Pip screen, Drift fins, Needle laser, Siege lance, Plasma thrower and Spike driver, as written on the [module pages](../../content/modules/README.md).

## Done when

- The port and shops can offer each one.
- A test for each thing they do that no sold module did before.
- Played in a browser.

## Progress log

- 2026-12-24, `main` (not committed): started.
- 2026-12-24, `main` (not committed): Heavy, Flicker and Pip screens, Drift fins (evasion with no energy, shown by your hull), Needle laser, Siege lance, Plasma thrower (burn) and Spike driver (piercing) are sold. Three new tests; `npm test` 229 passed, typecheck clean, `npm run sim` targets met, Drift fins installed and a fight opened in headless Chrome. Not checked on screen: the other seven.
