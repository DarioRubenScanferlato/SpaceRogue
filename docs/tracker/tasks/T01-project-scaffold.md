---
id: T01
title: Project scaffold
epic: E1
kind: build
status: done
depends_on: []
version: alpha
---

## Goal

A TypeScript project that runs, tests and builds.

## What was built

Phaser 4, Vite, Vitest and strict TypeScript. `src/game/` is type-checked a second time without DOM types.

## How it is checked

`npm test`, `npm run typecheck`, `npm run build`.
