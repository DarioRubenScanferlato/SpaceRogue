# Characters who talk (T224)

An investigation, with what has since been built from it. The portrait generator now exists ([below](#what-is-built-t298)), but the game doesn't show it yet, and no named character is approved. Prices and terms were read on 2026-12-30.

## What is built (T298)

Owner note (T298): "add different genders, and other accessories (glasses, eye patches, goggles, jewels). with lesser frequency scars and face tatoos".

Code draws animated portraits of humans and of one alien race, The Long Table, from a seed. They are 96 px art in four brightness steps of one colour. Each character has calm, pleased, wary and alarmed faces, and every one of them idles (a blink and a slow bob) and talks.

![Two humans and two of The Long Table idling and talking through the four expressions](pictures/t298-talking.png)

![Humans, seeds 1 to 16 as they come](pictures/t298-humans.png)

![The Long Table, seeds 1 to 16 as they come](pictures/t298-aliens.png)

![Six chosen seeds across the four expressions, at rest and with the mouth open](pictures/t298-expressions.png)

**Browse more.** Run `npm run dev` and open <http://localhost:5173/tools/characters/>. Step through seeds or type one, switch between humans and The Long Table, pick an expression, press Talk to type a line, and switch between amber and green. The page isn't part of the published build. `node tools/art/render.mjs tools/characters/sheets.ts` redraws the four pictures above.

**Use it.** `src/scenes/art/character.ts` is the whole interface. Nothing keeps time: the caller passes it.

```ts
const who = character(seed, "human"); // or "long table"
const pose = poseAt(who, now, "wary", talkingMouth(line, msSinceTheLineBegan));
const pixels = toPixels(who.draw(pose), tints.amber); // or tints.green, or any "rrggbb"
```

A pose is an expression, one of four mouth shapes, one of three eyelid positions and a bob. Each is drawn the first time it is asked for and then kept.

**The Long Table, not Omnigrasp.** A gourmet race can carry a mood in its tasting feelers, head crest and side frills as well as its face, so an expression changes the outline. Omnigrasp's arms and freight would mostly fall outside a head and shoulders.

**How well the faces work.** At 4× they read as faces at once, and eyes, brows and mouth tell the four expressions apart. The limits:

- Humans all look straight ahead and are built the same way, so they can look related. Hair, headwear and kit set them apart far more than faces do.
- Age shows mostly as grey hair and a few lines.
- Dark skin with black hair is the dimmest portrait. It stays readable, with less detail than a fair face.
- White and fair hair can show as flat bright shapes, and a headwrap can read as hair with a band.
- The Long Table hold up better than the humans. Their weak points are a crowded nose, feelers and mouth, and feelers that cross the cheeks when pleased or alarmed.

The rest of this page is the study as it was written before the generator.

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
