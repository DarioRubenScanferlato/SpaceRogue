---
id: T147
title: Reserve some deck cells for specific module types
epic: E2
kind: build
status: done
depends_on: [T142]
version: beta
---

## Goal

Reserve some deck cells for specific module types.

## Requirements

On a seeded subset of ships restrict selected cells to a module family, for example thrusters near engines. Explain restrictions before selection and during editing. Apply them to every covered cell, automatic placement and rearrangement checks.

## Done when

Test unrestricted ships, compatible and incompatible rotations, legal starter loadouts and expansion. Keep ordinary cargo storage available.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Added beta-only T and W edge reservations and matching purchase preference. Typecheck and 482 tests passed, including rotation, expansion, packing, cargo and seed parity. Chrome seed 12 showed both marks, installed a Needle laser in W and rejected it in T. [Preview](../../design/run-start.md). Frequency is provisional.
