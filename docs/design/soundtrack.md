# Soundtrack (T227, T254, T281)

The music is off when the game loads (T310). The **Music** switch in Options turns it on with every part playing, and the choice lasts until the page reloads.

The music is generated in the browser from data in `src/scenes/audio/song.ts`. It stays in A minor and changes every eight bars. Each section picks one of four chord progressions, four drum grooves, four bass lines, three lead phrases and which parts play. Neighbouring sections always differ in chords and drums, a snare run leads into the next one, and the full cycle is 48 sections. Your part switches, levels and speed apply on top.

**Theremin (T281).** One voice with vibrato that slides from note to note, singing long chord notes an octave over the pads. It joins the lead rather than replacing it, has its own switch and level, and plays every other section.

**Passing notes (T281).** Halfway through a bar whose chord is about to change, the pads add the chord's seventh and then its ninth on top, or the other way round when the next chord sits lower. Where the ninth would be a half step over the root (B and E), only the seventh plays.

## Listening examples

The music starts at section 1 when you switch it on and is the same every time. At the default speed a section lasts 20 seconds. Sound can't be paused to skip ahead, so wait for the time shown.

| Starts at | Chords open with | Drums | Instruments |
| --- | --- | --- | --- |
| 0:00 | Am9, Fmaj7 | four on the floor | all but theremin |
| 0:20 | Dm9, G11 | half time | theremin for lead |
| 0:40 | Fmaj9, G11 | broken beat | all but theremin |
| 1:00 | Am9, Cmaj9 | driving hats | theremin, no drums until the closing fill |
| 1:20 | Am9, Fmaj7 | half time | no pad or theremin |
| 1:40 | Dm9, G11 | broken beat | theremin, no bass |
