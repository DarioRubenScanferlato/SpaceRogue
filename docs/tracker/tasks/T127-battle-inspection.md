---
id: T127
title: Inspect modules during combat
epic: E9
kind: build
status: done
depends_on: [P03]
version: alpha
---

## Goal

Inspect modules during combat based on P03.

## Requirements

Show what installed modules do on hover during battle without allocating power or obscuring the controls.

## Done when

Check weapons, shields and devices during a live fight and while paused.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Hover any installed cell or a powered module title to see current stats and effects. In Chrome seed 16 bought Emergency bubble and Vector jets, checked both and Ion cannon during pause and live combat, including dismissal and unobstructed sliders. Typecheck and 467 tests passed.
