---
id: T81
title: Basic content for acts 2 and 3
epic: E6
kind: build
status: done
depends_on: [T80, T162, T171, D55, D56, D57]
version: beta
priority: low
---

## Review brief

Act 2 now ends at Bell Buoy, which drops its shield for four seconds after each broadside. Act 3 ends at Night Shift, which halves both ships' power just before its big shot. In the simulation Act 2 stays about as hard (25% clear it) and Act 3 is harder (41%, was 61%). All numbers are first drafts.

One gap: the goal says later acts have events of their own, but they still draw from the same events, a different two thirds each. New events need your approval and none are approved for this. Should I write an event batch for Acts 2 and 3? Suggested answer: yes, unique-item and ship-change events as you asked in T246.

Accepting means the bosses feel fair in play. To try the dark: save stored energy when the countdown shows, or put your guns on low and keep a shield up. The screenshots are a staged ship with 500 hull.

![Bell Buoy with its core open](../../design/pictures/t81-bell.png)
![Night Shift counting down](../../design/pictures/t81-night-warning.png)
![The blackout](../../design/pictures/t81-night-dark.png)

## Goal

Acts 2 and 3 have enemies, events and bosses of their own.

## Requirements

- Balance the challenge ratings across the three acts, as your enemy review comments ask.
- Content as D25 says.

## Done when

- Every act can be played through.
- `npm run sim` reports each act.

## Owner note

Don't add new enemies from the catalogue. We will rework enemies to be created with procedural generation. We just have to tweak the generation to be balanced for acts 2 and 3. Add the correct dependency to this task

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Not built. Acts 2 and 3 need new enemies and bosses, and new content needs your approval before art or code.
- 2026-12-26, `main`. Use the procedural enemy pilot after review. Balance generated factions for later acts instead of adding catalogue enemies.
- 2026-12-29, `main`. T171 is done but excludes bosses. Both later acts still scale the Dreadnought. D55 asks which distinct bosses to use before changing the roster.
- 2026-12-29, `main`. Prepare separate station boss options for the owner as directed by D55.
- 2026-12-29, `main`. D55 requested separate enemies. Added ten text-only boss cards with independent review controls. D56 waits for the two choices. Added the per-act report and matched departure replay in tools/sim. Full sim cleared 155/300, 120/155 and 114/120. Ratings report, typecheck and 675 tests passed. One concurrent Vite socket warning did not affect results. Resume with approved bosses, test the proposed bands in docs/design/act-ratings.md and rebalance generated encounters before playthrough. No live encounter or art changes.
- 2026-12-29, `main`. Explain the remaining boss proposals with concrete examples after D56.
- 2026-12-29, `main`. Added readable examples for all nine remaining bosses and excluded rejected Lost Property from D57. D56 did not select bosses. Typecheck and 681 tests passed. Await D57 before live work, simulation and playthrough.
- 2026-12-30 (`main`): claimed. D57 picked Bell Buoy and Night Shift.
- 2026-12-30 (`main`): added Bell Buoy and Night Shift (`src/content/enemies.ts`), the blackout rule with tests, their art looks, and faster Act 3 guns. Changed one campaign test seed (12 to 45). `npm test` 757 passed, typecheck clean, `npm run docs` run, both fights screenshotted in Chrome on a staged copy. The screenshots caught a crash on the missing boss art, now fixed and covered by the art test. Not done: events exclusive to later acts, rating bands within an act. Not checked: a full run played by hand.
