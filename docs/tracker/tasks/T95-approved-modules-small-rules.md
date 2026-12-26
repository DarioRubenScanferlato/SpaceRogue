---
id: T95
title: Sell the approved modules that need a small new rule
epic: E4
kind: build
status: done
depends_on: [D08, T94]
version: alpha
---

## Goal

From D08: the approved modules can be implemented.

## Requirements

- The approved alpha modules on the [module pages](../../content/modules/README.md) that are not in the game and need a rule of their own: most shields, thrusters and utilities, the Trade hold, the Ward hammer and the Flash boiler.
- Modules that need Slow, Stun, Weak, Vulnerable, Brownout, drones or escaping stay out: those are beta.

## Done when

- A test for each new rule.
- Played in a browser.

## Owner note

Your proposed upgrades are underpowered. You have to consider an upgrade is more expensive than a new module

## For you to check

All three of your suggestions are built. These are picks I made while building them; say what to change.

- A shield now charges only when it is itself missing a point, so two part-empty shields no longer share the work.
- A Mirror veil hurts the attacker only when it alone stops the whole shot.
- Two of a Targeting array or Rhythm counter add up, and an Emergency vent with under 3 fuel does nothing.
- Upgrade numbers are mine. For the job modules: Targeting array +1 damage, Damage control 0.1 less upkeep, Repair gantry +2 hull a fight, Ammo fabricator 1 second faster.
- A Sensor mast has no upgrade, so the port now says so and won't charge for one.

## What you answered

1. **Mirror veil, Siphon screen and Hardened screen** act on what that shield absorbs, but all shields share one pool of points today. My suggestion: each shield keeps its own points, and hits drain them in the order you installed them. Is that right?
2. **Sensor mast** shows which enemy or event waits at a node. That means choosing them when the map is made instead of on arrival. Fine to change?
3. **Trade hold:** built as written, buying and selling in one shop earned a credit a unit, with no limit. It now pays the extra only for goods bought somewhere else. Is that right? The entry in cargo-bays.md doesn't say this yet.

Your answer: "all the things you suggested are perfect".

## Progress log

- 2026-12-24, `main` (not committed): started.
- 2026-12-24, `main` (not committed): added 1 cargo bay (Trade hold), 2 weapons (Ward hammer, Flash boiler), 5 shields (Bastion lattice, Idle-charge screen, Fuel-fed barrier, Ablative shell, Emergency bubble), 5 thrusters (Combat thrusters, Micro-jets, Afterburner, Fuel-injected, Feint jets) and 10 utilities (Shield amplifier, Keel frame, Salvage arm, Kindling injector, Rhythm counter, Emergency vent, Targeting array, Damage control, Repair gantry, Ammo fabricator).
- Picks to check: two of a Targeting array or Rhythm counter add up; an Emergency vent with under 3 fuel does nothing; upgrades of the new modules use numbers I chose.
- `npm test` 250 passed, typecheck clean, `npm run sim` targets met. In headless Chrome: fights with the Fuel-fed barrier, Ablative shell, Emergency bubble, Fuel-injected thrusters, Damage control and Ammo fabricator ran with no page errors. The rest were not tried on screen.
- Left out: Damper screen and Opportunist targeter need beta status effects. The three shields and the Sensor mast wait on the questions above.
- 2026-12-24, `main` (not committed): fixed two ways to earn endless credits in one shop: the Trade hold's extra credit on goods bought there, and a re-roll redrawing trade prices and restocking the data core, against run-start.md. Tests written first; `npm test` 254 passed, typecheck clean, sim targets met. Trade hold checked in headless Chrome.
- 2026-12-24, `main` (not committed): started.
- 2026-12-24, `main` (not committed): built Mirror veil, Siphon screen, Hardened screen (each shield now keeps its own points) and Sensor mast (enemies and events are chosen when the run starts, so seeds give different runs than before). Also fixed: upgrading a Targeting array, Damage control, Repair gantry or Ammo fabricator charged 50 credits and changed nothing. Tests first; `npm test` 267 passed, typecheck clean, sim targets met. In headless Chrome: a Mirror veil fight, and the map with a Sensor mast including an event's odds on hover. Not tried on screen: Siphon and Hardened screens.
