---
id: T159
title: Animate ship flight, thruster flames and engine glow
epic: E8
kind: build
status: todo
depends_on: [T142]
version: beta
---

## Goal

Make the player ship feel like it is flying even between volleys.

## Requirements

- Give the hull subtle drift and banking. Move fitted modules, lights and firing points with it.
- Anchor flickering exhaust and a soft glow to actual rear nozzles on generated hulls. Vary plume length and brightness with thrust. Leave bare hull edges clear.
- Keep effects in the pixel-art style and independent of combat timing. Keep inspection views steady.

## Done when

Show motion clips for compact and wide ships, including multiple engines and a hull without visible exhaust. Check that the flames stay attached, shots line up and the HUD remains readable.
