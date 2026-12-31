---
id: T299
title: Brainstorm ways to make bosses more unique
epic: E6
kind: build
status: in_review
depends_on: []
version: v1
---

## Review brief

Ten ideas are waiting in [batch 12](http://localhost:5180/#/approvals/batch-12), each with its own verdict. They are text only: nothing is drawn or built.

| Idea | Boss | What happens | Size |
| --- | --- | --- | --- |
| **Arrivals and visible damage** | All | Twice the size, an entrance, plates that tear off | Medium |
| **Guns you can shoot off** | Dreadnought | Aim at a turret to remove its gun for good | Small to medium |
| The slow roll | Dreadnought | Takes turns: gun side fires, armour side resists | Medium |
| In the beam | Bell Buoy | A lighthouse sweep stops you dodging | Medium |
| The toll | Bell Buoy | A bell halves every half-charged gun | Small |
| **Hide in the dark** | Night Shift | The floodlight hits harder the more power you draw | Medium |
| The Night Freight | New | A train of cars, each with one job | Large |
| Your Reflection | New | Your own ship, copying your power 3 seconds late | Large |
| **The Salvage Maw** | New | Jaws drag you in. Jets or hits hold you off | Medium |
| The Harpooner | New | A barbed line drains your energy until cut | Small to medium |

**Recommended first** (bold above):

1. **Arrivals and visible damage**: the largest change in looks, for all three bosses, with no balance risk.
2. **Guns you can shoot off**: gives the first boss a real choice, mostly with what drones already do.
3. **Hide in the dark**: makes Night Shift unlike any other fight and rewards timing your power.
4. **The Salvage Maw** as the next new boss: it is the only idea that makes jets the main tool.

### Questions

1. **A new boss needs a place.** Should it replace one of the three stations, or be drawn at random with them? Suggested: drawn at random for its act, so runs differ.
2. **A ship without powered jets or a second gun** finds some ideas much harder. Suggested: keep a second answer in every idea, as written, and check each in the simulator when built.

Approving an idea lets it become a build task. Nothing else changes.

## Goal

You have ideas to pick from that make each boss look and play like nothing else in the run.

## Requirements

- Owner request (2026-12-31): “brainstorm ideas to make bosses more unique (graphics and gameplay)”.
- Cover both graphics and gameplay, for the three bosses in the game (Dreadnought, Bell Buoy, Night Shift) and for new ones.
- Start from the [boss proposals](../../content/bosses.md) and go beyond them.
- Each idea says what the player sees (shape, parts, animation, how the fight changes on screen), what it does, how the player answers it with the controls they have, and roughly what it needs to be built.
- Put the ideas in the boss catalogue as a new review batch, so each gets its own verdict. Text only: no art and no game code.

## Done when

- The ideas are listed in Content approvals, and the review brief summarises all of them with a recommendation.
- `npm test` and `npm run typecheck` pass.

## Progress log

- 2026-12-31: started on `development`.
- 2026-12-31: wrote ten ideas as batch 12 in `docs/content/bosses.md`: graphics for all bosses, two or one for each boss in the game, and four new bosses.
- Verified: `npm test` (1013 passed) and `npm run typecheck`; the ten appear under batch 12 in Content approvals. Not checked: no idea has been simulated or drawn.
