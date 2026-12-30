---
id: T258
title: Evolve basic ships through boss upgrades
epic: E8
kind: build
status: done
depends_on: [T249, T181, D59]
version: beta
priority: high
---

## Review brief

**Accepting this keeps the new decks and station hardware.** It is on `main`, uncommitted. The permanent perks from D59 are not built: they are a separate question, D60.

- **Starting ships** are grey and plain. Every deck cell, including ones bought later, sits on the plating, centred on the ship.
- **Station rewards** grow their hardware: gun mounts, armoured wings or a drive assembly. You pick and confirm, and the ship places the cells. A second matching pick mirrors the first.
- **Colour is earned.** The first reward paints the new hardware and a stripe, the second the whole ship. Selling or packing the module keeps cells, structure and paint.
- **Port grid bonus:** about half the time it is a hull refit that places its own two cells. Otherwise you place them.

Worth knowing:

- Decks are still fairly blocky and cover under half of the hull's length. On wide barges they look small. Bigger cells would fill more, if you want that next.
- Starters lost their wings and twin engines, so they look more alike.
- Balance is not simulated, and the new deck shapes change what fits. A starter can be one cell off its old size.
- The tutorial now uses seed 11614, because 6212 no longer offers the same route.
- Not checked: touch, other window sizes and the rest stop view.

**Question:** do the decks follow the hulls well enough, and should station hardware place itself? I suggest accepting and playing a run. If a deck looks wrong, name the ship.

![Same starting hulls, before and after](../../design/pictures/t258-starters-before-after.png)
![One ship over three acts, two paths](../../design/pictures/t258-three-acts.png)
![The three station rewards previewed](../../design/pictures/t258-reward-previews.png)
![The port's hull refit](../../design/pictures/t258-port-refit.png)
![A ship with weapon bays at a port](../../design/pictures/t258-bays.png)
![Wings and drive in combat](../../design/pictures/t258-combat.png)

## Goal

Start with a modest ship and let the player earn a distinctive silhouette through boss rewards.

## Requirements

Assign implementation to a separate agent at high reasoning effort after D59 approval. Use T249’s study to simplify starter paint and equipment while preserving recognisable hulls and cockpits. Generate colour, wings, thrusters and gun mounts from the seed and chosen upgrades. Apply only approved bonuses. Preserve station eligibility, preview, cancellation, skip and final victory.

Owner clarification (2026-12-30): Integrate the current grid expansion bonuses in this change, so that grid expansions are not chosen by the player all the time: sometimes the player gains them through a change to the ship's appearance, with a procedurally added component. Pay attention to how the grid is built on ship expansions. It follows the shapes and overlaps the drawing well, while staying inside its edges. Improve the same on the starting hulls, which does not work well in the game today.

## Done when

Test repeat and mixed choices across both station rewards, deterministic appearance, legal deck fit and the approved effects when equipment leaves. Check selection, rewards, ship panel and combat in the browser. Capture the same seed across three acts with contrasting upgrade paths. Run npm test and npm run typecheck.

## Progress log

- 2026-12-30, `main`. Claimed. Added the owner clarification to Requirements. Implementation delegated to a separate agent at high reasoning effort, as the spec asks.
- 2026-12-30, `main`. Built by the delegated agent: `src/game/{frame,refit}.ts`, `src/scenes/art/shipParts.ts`, deck and renderer changes, tutorial seed 11614, and [the perks proposal](../../design/boss-upgrades-proposal.md). `npm test` (811), typecheck and build pass. Muted Chrome: selection, rewards, port refit, ship panel, combat, and two weapon-bay ships at the port. Not checked: balance, touch, other window sizes, rest stop. Added D60 and T262 for the permanent perks.
