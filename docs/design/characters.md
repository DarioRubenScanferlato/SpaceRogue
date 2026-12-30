# Characters who talk (T224)

An investigation. Nothing here is built, and no character is drawn or approved. Prices and terms were read on 2026-12-30.

## The look: a monochrome terminal

The owner: "it should look like a monochromatic terminal" (T224). A dialogue is one terminal screen in a single colour on black: a header with the channel and speaker, the portrait, typed text with a block cursor, and choices as numbered lines. The selected choice is inverted. Scanlines are in the background only, and text has no glow (T206). The rest of the game keeps its colours.

![The terminal in amber](pictures/t224-terminal-amber.png)
![The same in green](pictures/t224-terminal-green.png)

A portrait is drawn in the same colour, as three or four brightness steps with dithering. That changes the comparison below a little. The palette no longer has to match, so a generated or commissioned portrait (C and D) can be converted to one colour and fit better than before. Helmets still suit code best, because one colour leaves a face even less to work with.

## What exists

Events name people (Nell, the lifeboat pilot) in one line of text over a picture of their ship. There is no portrait, speaker name, text animation or voice. All art is drawn by code (D24). [art.md](art.md) already warns that scenes with people are where that method gets hard.

## Ways to make them

| Way | Effort | Cost | Licence | Match with the ships | How many |
| --- | --- | --- | --- | --- | --- |
| A. Procedural suits: helmets, visors, hoods and radios built in code from layered parts | About one work session for a first kit, then minutes per character | None | Ours | Same renderer, palette and light as ships and event pictures | Dozens, by combining parts |
| B. Human faces from parts combined in code | Several sessions, with many rounds on faces | None | Ours | Weak. Small faces are where code art looks worst | Dozens, if the faces pass |
| C. Image generator (for example PixelLab) | Hours, plus cleanup and consistency checks per character | A subscription. Third-party lists give $12 to $50 a month, not confirmed on the vendor's pages | PixelLab's [terms](https://www.pixellab.ai/termsofservice) say you own what you make and may use it commercially. Purely generated images [have no US copyright](https://www.jonesday.com/en/insights/2025/02/copyrightability-of-ai-outputs-us-copyright-office-analyzes-human-authorship-requirement) | Its own style and light. Needs recolouring to the palette | Many, with drift between poses |
| D. Commissioned artist | Weeks of calendar time | Varies widely. Marketplace listings run about $25 to $55 a still portrait, and one studio [starts at $50 a character](https://www.pixelscapes.com/commissions/) for personal use only | Commercial rights must be agreed in writing | Can be excellent if briefed with our palette | As many as you pay for |

## What each needs to cover

| | Recommended (A) | B to D |
| --- | --- | --- |
| Expressions | Visor readout, head tilt, lamp colour: calm, pleased, wary, alarmed | A drawing per expression. Listings charge extra for each |
| Talking and idle | A waveform on the radio moves as text types. A visor blink and a slow bob at idle | Mouth frames and blink frames per character. PixelLab offers mouth positions for a portrait |
| Colour | One phosphor colour in dithered steps | The same, converted after drawing |
| Text | Typed at about 45 characters a second. A click or Space shows it all. Choices work from the start | Same |
| Sound | Short synthesized blips, a pitch and tone per character. No files or licence | Same |
| Layout | Portrait left of the speech box, choices below | Same |

The portrait is large, 96 px art shown at 4×, and the choices are tall rows in large type (T224). The sketches hold three choices. A fourth fits under them without shrinking the portrait.

## Recommendation

A. A helmet or a hood hides the part code draws worst, fits a game whose pictures are built from plates and lamps, and costs nothing per character. Nell already sells fuel out of her helmet. It also leaves C and D open: the layout takes any 96 px portrait.

Its limit: characters are told apart by silhouette, colour, kit and voice, not by face. If you want faces that carry emotion, D is the better choice.

## Build tasks, if approved

1. Text proposals for two characters (name, job, voice, look) for your approval. Nothing is drawn before that.
2. The terminal screen: header, typed text, skip, voice blips, with an empty portrait box. Sound settings belong with T227's Options.
3. The portrait kit and the approved characters, shown for review before any event uses them.
