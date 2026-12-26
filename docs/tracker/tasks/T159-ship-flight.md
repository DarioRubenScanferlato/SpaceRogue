---
id: T159
title: Animate ship flight, thruster flames and engine glow
epic: E8
kind: build
status: in_review
depends_on: [T142]
version: beta
---

## Review brief

Ships drift and bank with their installed modules. Nozzle flames flicker and lengthen with evasion. Firing points move with the hull.

Do the drift and glow feel right, or should either be subtler? The screenshot shows alignment. Watch a battle in the browser to judge motion. A motion clip and a nozzle-free case are still missing.

![In-flight exhaust and guns aligned with the hull](../../design/pictures/t159-fly.png)

## Goal

Make the player ship feel like it is flying even between volleys.

## Requirements

- Give the hull subtle drift and banking. Move fitted modules, lights and firing points with it.
- Anchor flickering exhaust and a soft glow to actual rear nozzles on generated hulls. Vary plume length and brightness with thrust. Leave bare hull edges clear.
- Keep effects in the pixel-art style and independent of combat timing. Keep inspection views steady.

## Done when

Show motion clips for compact and wide ships, including multiple engines and a hull without visible exhaust. Check that the flames stay attached, shots line up and the HUD remains readable.

## Progress log

- 2026-12-26, `main`. Started implementation.

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. In battle, generated ships now drift and bank with their modules, and flickering exhaust with a soft glow sits on each rear nozzle, longer while thrusters give evasion. Shots leave from and hit the drifted position. Other screens are unchanged. Typecheck and 505 tests passed; checked still frames in Chrome seeds 1 and 15. No motion clips were recorded, and no hull without exhaust was found, since every drive style has nozzles. Please watch a fight: npm run dev.
