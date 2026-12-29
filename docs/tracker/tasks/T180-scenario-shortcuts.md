---
id: T180
title: Jump directly to a boss or act reward in the local game
epic: E7
kind: build
status: done
depends_on: []
version: beta
---

## Goal

Let the owner test late scenarios without replaying the act (T133).

## Requirements

Provide repeatable local development shortcuts to a boss battle and the current post-boss choice. Use real game state and controls. Leave normal starts and the published build alone.

## Done when

Document direct links, verify both scenarios and normal play in a browser, check production exclusion and show screenshots.

## Playtest

[Play the Act 1 boss](http://localhost:5173/?scenario=boss) or [open the current Act 2 reward](http://localhost:5173/?scenario=reward). Use the local dev server. Both shortcuts use seed 1 and the third ship, skip travel to the last jump and take the Blockade route. The reward shortcut resolves the fight at default power. Reload for ordinary ship selection. Reopen either link to repeat the scenario.

![Act 1 fight in progress](../../design/pictures/t180-playing.png)
![Current inter-act reward](../../design/pictures/t180-reward.png)

## Progress log

- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Added one-shot local boss and reward shortcuts. Chrome verified normal ship selection, starting the boss and taking the credit reward. Typecheck and tests passed. Production build retained the prior bundle hash and excluded scenario code. Full fight checked in simulation.
