---
id: T143
title: Generate module art that matches the host ship
epic: E8
kind: build
status: done
depends_on: [T142]
version: alpha
---

## Goal

Generate module art that matches the host ship.

## Requirements

Draw approved modules procedurally using the ship generator’s pixel scale, bevels, panel seams, shading and hull palette. Preserve recognizable functional details, rotation and exact footprints. Keep loose stock readable.

## Done when

Show the same modules across contrasting ships and rotations in the shop and battle. Verify deterministic pixels, recognizable equipment and clear empty cells.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Generated fitted parts using host lighting, paint, vents and function-specific machinery. Chrome seeds 9 and 21 showed the same three modules, rotated the cargo rack and entered combat. [Images](../../design/art.md). Typecheck and 475 tests passed, including all playable rotations. Visual inspection sampled two palettes.
