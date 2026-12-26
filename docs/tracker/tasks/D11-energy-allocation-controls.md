---
id: D11
title: Energy allocation controls
epic: E3
kind: decision
status: done
depends_on: []
version: alpha
---

## Question

What exactly does the player do during a battle?

## Suggested answer

A suggestion, not settled. Change it as you like.

Each powered module has an on or off switch. The player can pause, and can change switches while paused. Speed is 1x or 2x. Turning a weapon off resets its charge.

## What you've said so far

On the modules page you added: "The allocation can happen at interval of 0.5 energy/s". Does that mean you set how much energy each module gets, in steps of 0.5 a second, instead of the on or off switch suggested above?

## Decision

Correct, and obviously the sum of allocation can't go over the total production rate. If a player wants to reallocate energy, they need to deallocate from somewhere so that they have some spare energy.
