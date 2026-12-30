---
id: T268
title: Redraw encounter markers on the chart
epic: E8
kind: build
status: in_review
depends_on: []
version: beta
---

## Review brief

**The old map markers are back**, as your note asked. The new drawings are removed from `main` (uncommitted). Nothing else on the map changed.

**Question:** close this task? Suggested: yes, accept. There is nothing left to build.

![The map with the restored markers](../../design/pictures/t268-restored.png)

## Goal

Make the encounter markers feel like the instrument icons on the same screen. T196 found the map still uses flat colour ramps for these symbols.

## Requirements

Use the procedural instrument palette, shading and pixel scale. Keep start, shop, rest, event, ordinary battle, elite and boss distinct at their actual size. Preserve the seeded sky, route layout, labels and hit areas.

## Done when

- Check every marker for distinct artwork and inspect the start, route choices and exits in the beta browser build. Verify travel and map previews still work.
- Include before and after screenshots in the review brief.
- Run `npm test` and `npm run typecheck`.

## Owner note

no, keep the existing map markers, don't update them with the new ones you created

## Progress log
- 2026-12-30, `main`. Claimed.
- 2026-12-30, `main`. Redrew the seven chart markers in starChart.ts as modIcon schematics on a 48 pixel canvas, shown at 1x. npm test and typecheck pass. Muted Chrome: seed 58 start, middle and exits before and after, route preview with M, and a jump into a fight. Not checked: touch, other window sizes.
- 2026-12-30, `main`. Owner note: keep the existing markers. Putting the old drawings back.
- 2026-12-30, `main`. Owner note applied: restored the previous marker drawings in starChart.ts (identical to the last commit) and their scales in MapScene.ts, leaving the T251 map work. npm test (867 pass), typecheck, muted Chrome capture of the map. Removed the two pictures of the dropped drawings.
