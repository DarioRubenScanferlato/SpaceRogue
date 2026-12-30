---
id: T281
title: Add a theremin lead and pad transition notes to the music
epic: E9
kind: build
status: todo
depends_on: []
version: beta
---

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
