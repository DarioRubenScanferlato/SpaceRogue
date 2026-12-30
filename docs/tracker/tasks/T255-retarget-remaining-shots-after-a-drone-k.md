---
id: T255
title: Retarget remaining shots after a drone kill
epic: E4
kind: build
status: done
depends_on: [D40]
version: beta
---

## Review brief

When a shot kills a drone, the rest of the volley now goes to the next live drone on that ship, or to the hull. Before, those shots hit the dead drone and did nothing. Other guns aimed at the dead drone move the same way. Damage left over from the killing shot is still lost, and cost and cooldown are unchanged.

This replaces two earlier rules: guns went back to the hull even with another drone alive, and a volley could not reach the Scrapper tender's hull. It makes multi-shot guns noticeably better against drones. I suggest accepting.

![Aimed at drone 1](../../design/pictures/t255-aimed.png)

![One volley later: both drones destroyed and the third shot took 2 hull](../../design/pictures/t255-after.png)

The pictures come from a throwaway copy whose first fight is the tender and whose gun fires three shots of 2 damage.

## Goal

Keep a multi-shot weapon firing at live targets when its selected drone dies mid-volley.

## Requirements

Resolve each remaining shot using the current targeting rules for that gun, falling back to the hull when no drones remain. Keep excess damage from the killing shot on the drone. Preserve other guns’ targets, volley cost and cooldown.

## Done when

Write a failing regression test first. Cover first, middle and last shot kills, another live drone, a surviving drone and no valid target. Verify damage and resource use with fixed seeds. Capture a browser fight showing the redirected shots. Run npm test and npm run typecheck.

## Progress log

- 2026-12-30, `main`. Claimed. Failing test first.
- 2026-12-30, `main`. Wrote `src/game/retarget.test.ts` first (4 of 7 cases failed), then fixed `playerFires`. Updated two tests in `drone.test.ts` that expected the old rule, and `docs/design/combat.md`. `npm test` 796 passed, typecheck clean. Watched one redirected volley in muted headless Chrome on a throwaway copy. Balance sims were not rerun.
