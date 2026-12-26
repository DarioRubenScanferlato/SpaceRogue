---
id: T71
title: Spike: how to make or find the pixel art
epic: E8
kind: build
status: done
depends_on: []
version: alpha
---

## Goal

Find the best way to get pixel art for this project: make it ourselves, or use online sprites with a permissive licence.

## Requirements

- Compare the ways to make it: tools, effort, and how consistent the result is.
- List sprite packs that would fit, each with its licence and what the licence asks of us.
- Say what size and palette to use with the current 1280x720 screen and grid cells.

## Done when

- `docs/design/art.md` holds the comparison and a recommendation.
- A small sample of the recommended way is shown in the game or as an image.

## Progress log

- 2026-12-24: set aside before any work, to act on your D08 answer.
- 2026-12-24, `main` (not committed): started.
- 2026-12-24, `main` (not committed): docs/design/art.md compares four ways, lists sprite packs with licences and recommends text sprites; docs/design/art-sample.png is the sample, drawn by a throwaway script that isn't in the repo. npm test: 250 passed. Not checked: the licences marked "listing only" in art.md, and smoothPixelArt in the game. D24 is yours to answer.
- 2026-12-24, `main` (not committed): second round for your D24 answer: 10 objects at 32 px a cell, an in-game size mock, a method for each kind of art and two image services. The first sample, `art-sample.png`, is replaced and removed.
