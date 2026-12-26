---
id: T157
title: Implement three reachable hyperjump exits per act
epic: E6
kind: build
status: done
depends_on: [T135, D46, D49]
version: beta
---

## Goal

Implement three reachable hyperjump exits per act.

## Requirements

Build the three destinations designed in T135, with distinct challenges and a clear preview. Completing one must advance the act or end the run exactly once.

## Done when

Test seed replay, reachability of all three endpoints, each outcome and the final act.

## Evidence

All routes meet before jump six. Pick one lane and keep making choices within it. The dealer accepts two spare guns and the gate takes 40 credits. Both let you fight instead. Current guards use the Wooden frigate and Pyre carrier. [Full rules and examples](../../design/hyperjump.md).

![Three exits and prices](../../design/pictures/t157-exits.png)
![Dealer with two extra packed guns in a staged late-run position](../../design/pictures/t157-dealer.png)

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Implemented three lanes, fork previews, weapon selection, tolls, fallback fights and final victory. Replayed 100 seeds and all outcomes in tests. Played a normal opening and staged late positions with extra guns in Chrome to check dealer payment, reward port, final payment and an unaffordable gate fight. No full manual three-act run. Build, typecheck and 517 tests passed.
