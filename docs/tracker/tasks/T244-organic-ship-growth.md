---
id: T244
title: Grow ship silhouettes procedurally in the progression study
epic: E8
kind: build
status: done
depends_on: [T243]
version: beta
---

## Goal

Make each ship grow naturally from its starter and avoid repeated flat attachments.

## Requirements

Use the generator's palette for every new ship pixel. Show screenshots during iteration and varied seeded progressions. Keep the experiment in the study.

## Done when

- The study shows start, middle and final stages for multiple hulls with procedural extensions and shading.
- Share screenshots of the experiments and verify palette use and repeatability.

## Progress log

- 2026-12-29, main. Started a second pass on T243.
- 2026-12-29, main. Replaced T243's pasted attachments with seeded cross sections, shaded fairings and six refit paths. [Open the study](../../design/ship-growth.html) or regenerate with `node tools/art/shipStudy.mjs`. Compare [initial shells](../../design/pictures/t244-shell.png), [machinery](../../design/pictures/t244-detail.png), [new profiles](../../design/pictures/t244-profiles.png), [final fleet](../../design/pictures/t244-fleet.png) and [one starter across all paths](../../design/pictures/t244-shared.png).
- 2026-12-29, main. Verified browser controls, all 12 palettes, deterministic replay and stage growth. Checked bounds and mid-to-final pixel coverage across 600 seeds and six paths. Typecheck, strict study compilation and 642 tests passed. Standalone design only. Real equipment placement and in-game play remain untested. If adopted, drive one refit from actual installed modules.
