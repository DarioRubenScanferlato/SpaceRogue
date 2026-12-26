---
id: T145
title: Match the interface to the pixel ship generator
epic: E9
kind: build
status: done
depends_on: [T142]
version: alpha
---

## Goal

Match the interface to the pixel ship generator.

## Requirements

Study the supplied tool’s typography, panel borders, palette, spacing and interactive states. Apply a coherent treatment through the shared UI and main screens while keeping stats legible.

## Done when

Compare selection, port, map and battle screenshots against the tool. Verify hover, disabled states and controls at game resolution.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Applied generator palette, fonts, mesh and controls. [Screenshots](../../design/art.md) from seed 21 at 1280 × 720. Checked hover, disabled trades, selection, tabs, map travel and combat in Chrome. Typecheck, build and 475 tests passed. Vite still warns about bundle size. Other browsers untested.
