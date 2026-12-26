---
id: T47
title: Overclocking
epic: E4
kind: build
status: done
depends_on: [T45, D22, D41]
version: beta
---

## Goal

Extra energy for extra benefit, at a cost.

Size: large.

## Requirements

- As D22 says.
- Overclocking is built into particular weapons and shields, each with its own mode. It is not a module of its own or something fitted to another (D08, owner note).

## Done when

- Tests for the benefit and the drawback.
- Played in a browser.

## Owner note

I reviewed the items

## Ideas for modules

Drawbacks proposed for D22, none approved. An activation is one shot or one shield point restored.

- Energy weapon: cooldown 25% shorter, and each shot gives your own ship 1 Overheat stack (your example).
- Energy weapon: 50% more damage for 2 more energy a shot, with a 20% chance to stun itself for 3 seconds (your example, needs Stun).
- Kinetic weapon: one more shot and 1 more ammo a volley, with a 15% chance to jam and lose the ammo.
- Shield: restores twice as fast for twice the energy, and every third point costs 1 hull.

Check how fast repeated shots build up Overheat. Do shields stop stacks a ship gives itself?

## Progress log

- 2026-12-24: not started. Waiting on the answers above.
- 2026-12-24: moved to beta on your note, and the separate overclock page removed.
- 2026-12-25, `main`. Started implementation.
- 2026-12-25, `main`. Proposed the Redline lance and Surge lattice in their respective catalogues, including a 12-second heat and energy comparison. Awaiting D41 and content review before implementation. Typecheck and tests passed. No gameplay or browser changes.

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Built the Surge lattice with its own overclock, per D41 and only that shield. The switch waits for the next charge cycle, shows the pending mode and keeps the overclocked count. A module drawing all it could keeps doing so after a switch. Typecheck and 505 tests passed. Chrome seed 57: bought it, switched overclock on and saw the faster recharge and 2 energy a second. The third-point hull cost is covered by tests, not watched in the browser. Balance is untested.
