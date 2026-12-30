---
id: T284
title: Propose new boss bonuses and ship upgrades
epic: E6
kind: build
status: in_review
depends_on: []
version: beta
---

## Review brief

Ten new station upgrades are waiting in [Content approvals, batch 11](http://localhost:5180/#/approvals/batch-11). Each would sit beside the six you have, take no deck space, last for the run and have no drawback. Numbers are first drafts and not simulated. No art and no code yet.

| Upgrade | What it does | Works with | The hull grows |
| --- | --- | --- | --- |
| Firing chain | A weapon that fires gives each weapon touching it a quarter of its charge | Guns packed side by side | A feed belt between two gun mounts |
| Overvolt rails | A weapon with all the power it can use deals 1 more damage a shot | Timed power shifts, multishot guns | Coil rings along the bow |
| Point-defence turret | Every 6 seconds it shoots down the next enemy shot | Slow heavy enemies | A small domed turret |
| Charged emitters | Your shields start every fight full | Slow shields, Flywheel barrier | Emitter spines on both flanks |
| Prow lance | Every fight opens with a 6 damage shot at the first enemy ship, shields first | Short fights and fleets | A long spike on the bow |
| Reclaimer | A won fight gives back half the fuel and ammo you spent in it | Ammo guns, routes with many fights | Intake scoops at the drive |
| Vector drive | Jump to any stop one jump ahead, connected or not, for 1 more fuel | Route planning, changing lanes | Side thrusters on booms |
| Dock crane | Move, swap and unpack modules between any two jumps | A packed spare weapon or shield | A folded crane arm |
| Salvage boom | Fight bonuses offer four choices instead of three | Builds still looking for a piece | A grappling arm with a claw |
| Overhaul gantry | Your largest module works as if it had one more upgrade | Big reactors, cannons and bays | A gantry over the middle |

Four change how you build or fly and not only your numbers: Firing chain, Vector drive, Dock crane and Overhaul gantry.

I left out "3 cargo for each empty deck cell" because a proposed cargo bay already does it.

### Questions

**Which ones do you approve?** Set each verdict in Content approvals. My picks: Firing chain, Point-defence turret, Vector drive and Dock crane.

**Dock crane breaks your rule that modules are rearranged only at ports and rest stops (D48), for the ship that has it. Is that all right?** Suggested: yes, the upgrade is worth picking because it breaks the rule.

Accepting this task means you have the list. Each approved entry needs a build task before it is in the game.

## Goal

You have more upgrade ideas to choose from for station rewards.

## Requirements

- Owner request (2026-12-30): "propose new ideas for boss bonuses/ship upgrades".
- Don't repeat the six upgrades of T262 or the three station modules.
- No significant drawbacks (D60). Each benefit fits in one sentence and matters in ordinary play (T219, T220).
- Each proposal says what it does, what it works with and what hardware the hull would grow.
- Write them as text proposals that appear in Content approvals. No art and no game code until the owner approves them.
- Suggested: about ten ideas, some that change how a ship is built or flown and not only its numbers.

## Done when

- The proposals are listed in Content approvals, and the review card shows them all.
- Run `npm test` and `npm run typecheck`.

## Progress log
- 2026-12-30, `development`. Claimed. Propose station upgrades as text for Content approvals.
- 2026-12-30, `development`. Added ten station upgrade proposals to docs/content/bonuses.md as batch 11, text only. npm test (889) and typecheck pass. Awaiting the owner's verdicts. Not simulated.
