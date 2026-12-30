---
id: T227
title: Add procedural synthwave music and Options controls
epic: E9
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

The beta now has a soundtrack made in the browser: synth pads, lead, bass and drums on an 8-bar loop in A minor, with ninth and eleventh chords. Options on the home screen switches and levels each part and sets the speed from 70 to 130 BPM. No audio files.

**I could not listen to it.** I measured it in Chrome instead: each part sounds alone, halving a slider halves its level, all off is silent, and nothing clips. Whether it sounds good is yours to judge. Music starts with your first click, because browsers require that. Settings reset when the page reloads.

To check: run the game, open Options, turn all but one part off and listen to each in turn, then drag Speed from end to end. The pitch should not change. Then start a game: the same mix should carry on. Does the loop sound like the game you want? Suggested answer: accept if it is pleasant for ten minutes, otherwise tell me which part grates. I can also save the settings between visits.

![The Options screen](../../design/pictures/t227-options.png)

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

## Progress log

- 2026-12-30 (`main`): claimed.
- 2026-12-30 (`main`): built `src/scenes/audio/` (song data with tests, synthesizers, scheduler) and `src/scenes/OptionsScene.ts`; enabled Options. In headless Chrome: switches, level and speed sliders changed the settings, which held after Back and New Game. Offline renders measured each part alone and at half level, all off (silent) and 70, 96 and 130 BPM, peak 0.66. `npm test` 751 passed, typecheck clean, build succeeded. Not checked: listening, how it sounds over minutes, hidden-tab behaviour on real devices.
