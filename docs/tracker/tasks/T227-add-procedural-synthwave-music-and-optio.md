---
id: T227
title: Add procedural synthwave music and Options controls
epic: E9
kind: build
status: todo
depends_on: []
version: beta
---

## Goal

Generate a simple, original synthwave soundtrack during play and let players shape the mix and tempo from Options.

## Requirements

- Generate four synchronized parts in the browser with synth pads, lead, bass and drums.
- Use seventh, ninth and eleventh chords in the pad progressions for harmonic variety. Keep the lead and bass in harmony with the pads.
- Enable Options on the home screen and provide a way back. Give each part its own on/off switch and intensity slider. Switching a part off and back on preserves its intensity.
- Provide one music speed control that changes the tempo of all four parts together without changing pitch. Apply changes during playback so the player can hear the result.
- Keep audio independent of gameplay speed and run state.

## Done when

- Listen to a generated passage in the beta and verify all four parts, including examples of all three pad chord extensions.
- In Options, solo each part, vary its intensity, mute all four, then restore the mix. Verify that only the intended parts change and that re-enabled parts rejoin in time.
- Try slow, default and fast tempos. Check that the parts stay aligned, pitch stays stable and combat runs at the same speed.
- Return to the home screen, start a game and change scenes. Verify that the chosen settings still apply and playback does not double up.
- Include an in-game screenshot of Options and listening steps in the review brief. Run npm test and npm run typecheck.
