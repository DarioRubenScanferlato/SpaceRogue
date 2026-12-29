---
id: D54
title: Which reactor gets the Research outpost change on a multi-reactor ship?
kind: decision
epic: E5
status: done
depends_on: []
version: beta
---

## Question

T209 gives the ship a total of +0.5 energy per second on success or −2 energy storage on failure for the rest of the run. With multiple reactors, should the whole change follow the first installed reactor, be split evenly, or go to a reactor the player selects? The successful tune also speeds up fuel consumption on all reactors.

## Suggested answer

Apply the whole change to the first installed reactor and transfer it if removed. This keeps the total fixed and avoids dividing half an energy unit into increments smaller than the allocation controls.

## Decision

Apply the whole change to the first installed reactor, transferring it if removed. The fuel penalty applies to all reactors.

## Progress log

- 2026-12-28. The owner’s latest answer in chat supersedes the earlier suggestion below.

> change the bonus to make it easy to apply, e.g. 0.5 for each reactor
