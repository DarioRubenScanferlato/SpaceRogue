---
id: T281
title: Add a theremin lead and pad transition notes to the music
epic: E9
kind: build
status: in_review
depends_on: []
version: beta
---

## Review brief

Two additions to the music. **I have not listened to either**; I checked the notes and measured the sound offline. Please click once and let it run for two minutes.

| Time | Listen for |
| --- | --- |
| 0:01 | **Pad passing notes:** two higher pad notes in the second half of the first bar, then again at almost every chord change (every 2.5 seconds) |
| 0:20–0:40 | **Theremin:** takes over from the lead. It slides between long notes with vibrato |
| 1:00–1:20 | Theremin over the lead, without drums |
| 1:40–2:00 | Theremin again, without bass |

It rests in the other sections, and has its own switch and slider:

![Options with the theremin's switch](../../design/pictures/t281-options.png)

### Questions

**Is the theremin at the right level, and does it sound like one?** Suggested: accept, or tell me louder, softer, more or less vibrato, or slower slides.

**Are the passing notes welcome at every chord change?** Suggested: keep them. The other choice is only at the end of each eight bars.

Accepting this task keeps both as they are.

## Goal

The soundtrack gets a singing lead and chords that lead into each other.

## Requirements

- Owner request (2026-12-30): "Improve the music - add a synth lead kind of like a theremin. Update the pads to add transition 7th/9th notes to chords".
- Add a synth lead that sounds like a theremin: one voice that glides between notes, with vibrato.
- The pads add 7th and 9th notes as transitions from one chord to the next.
- Keep the music generated from its data, the same every time, in A minor, and changing every eight bars (T227, T254).
- Suggested: the theremin joins the current lead rather than replacing it, with its own switch and slider in Options. Let it rest in some sections.
- Keep the sound off during automated browser checks.

## Done when

- Tests cover the new lead's notes and the pads' transition notes.
- The review card says when in the music to hear each change, and the owner has listened.
- Run `npm test` and `npm run typecheck`.

## Progress log
- 2026-12-30, `development`. Claimed. Add a gliding theremin part and 7th/9th passing notes in the pads.
- 2026-12-30, `development`. Added a theremin part (one oscillator with vibrato that glides, every other section) and seventh and ninth passing notes in the pads; tests in song.test.ts. npm test and typecheck pass. Rendered sections offline in muted Chrome: pitch matches the notes, level is near the lead's, silent in resting sections; Options shows its switch. Not done: listening, which needs the owner.
