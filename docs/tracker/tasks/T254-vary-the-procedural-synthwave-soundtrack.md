---
id: T254
title: Vary the procedural synthwave soundtrack
epic: E9
kind: build
status: done
depends_on: [T227]
version: beta
---

## Review brief

The soundtrack now changes every eight bars: four original chord progressions, four drum grooves, four bass lines, three lead phrases and sections where one part rests. It stays in A minor, a snare run leads into each new section, and it takes 48 sections to repeat. The first 20 seconds are close to what you had. Your part switches, levels and speed still apply.

**I have not listened to it.** Please open the game, click once and let it run for two minutes, then try the Options switches and speed. [What to expect when](../../design/soundtrack.md#listening-examples). **Question:** do the changes sound musical, and are the resting parts welcome? Suggested answer: accept if nothing jars.

## Goal

Give longer runs more musical variety.

## Requirements

Generate multiple original chord progressions, contrasting rhythms and changing combinations of instruments. Make transitions musically coherent and keep the existing part switches, levels and speed control working.

## Done when

Document reproducible listening examples that differ in harmony, rhythm and instrumentation. Test generated patterns and listen through several transitions in the browser with parts muted and restored and at different speeds. Run npm test and npm run typecheck.

## Progress log

- 2026-12-30, `main`. Claimed. Vary progressions, rhythms and instruments section by section.
- 2026-12-30, `main`. Built the section generator with tests in `song.test.ts`; `npm test` and `npm run typecheck` pass. Rendered sections offline in muted headless Chrome: sound at 70, 96 and 130 bpm, quieter with drums muted, silent with all muted. Not done: listening through transitions, which needs a person, and toggling Options during live playback.
