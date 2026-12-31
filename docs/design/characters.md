# Characters who talk (T224)

An investigation, with what has since been built from it. The portrait generator now exists ([below](#what-is-built-t298)), but the game doesn't show it yet, and no named character is approved. Prices and terms were read on 2026-12-30.

## What is built (T298)

Owner note (T298): "add different genders, and other accessories (glasses, eye patches, goggles, jewels). with lesser frequency scars and face tatoos".

Code draws animated portraits of humans and of one alien race, The Long Table, from a seed. They are 96 px art in four brightness steps of one colour. Each character has calm, pleased, wary and alarmed faces, and every one of them idles (a blink and a slow bob) and talks.

![Two humans and two of The Long Table idling and talking through the four expressions](pictures/t298-talking.png)

![Humans, seeds 1 to 16 as they come](pictures/t298-humans.png)

![The Long Table, seeds 1 to 16 as they come](pictures/t298-aliens.png)

![Six chosen seeds across the four expressions, at rest and with the mouth open](pictures/t298-expressions.png)

![Each accessory, scar and tattoo on a chosen seed: humans, then The Long Table](pictures/t298-accessories.png)

**Genders.** A human is a woman (about 45 in 100), a man (45) or nonbinary (10). Gender sets what a face leans towards, and each face still draws from the same head shapes, eyes and noses, so there are soft men and strong-jawed women.

| | Women | Men |
| --- | --- | --- |
| Jaw, chin and neck | Narrow, small chin, thin neck | Broad, squarer chin, thick neck, wider shoulders |
| Eyes and brows | Lashes and a heavier lid; thinner brows, higher and more arched | No lashes; heavier, flatter, lower brows |
| Nose and mouth | Smaller nose; fuller, tinted lips | Larger nose; wider, thinner mouth |
| Hair | Every style but a receding line, long ones more often | Every style, short ones and receding more often |
| Facial hair | None | A little over half |

A nonbinary face draws from between the two, with lashes, tinted lips and hair of either kind, and a little stubble now and then.

**Accessories.** How often a human has each, roughly:

| | In 100 |
| --- | --- |
| Glasses, round or square | 16 (and 2 a monocle) |
| Goggles, over the eyes or pushed up | 13 |
| Eyepatch | 8 |
| Cybernetic implant | 3 |
| Earrings: studs, hoops or drops | 31. More often on women; none under a hood or helmet |
| Pendant | 16 |
| Piercing: nose stud, septum, brow or lip ring | 20 |
| Scar: across the brow, cheek or nose | 4 |
| Face tattoo: cheek stripes, eye dots, a sign between the brows, tear lines or a cheek diamond | 3 |

Eyewear never takes an expression away: the brows are drawn over it, the lenses are clear and an eyepatch leaves the other eye to blink.

**The Long Table** have no genders here. Where their anatomy allows, about a third wear eyewear (spectacles, pince-nez, a monocle, goggles or a patch, about 7 in 100 each) and some wear jewels (a pendant, rings on the feelers or side lobes, beads in the locks, brow studs, a nose ring or a lip ring). About 4 in 100 have a scar on the brow or jowl, and 3 a tattoo of cheek dots or a brow sign.

**Browse more.** Run `npm run dev` and open <http://localhost:5173/tools/characters/>. Step through seeds or type one, switch between humans and The Long Table, pick an expression, press Talk to type a line, and switch between amber and green. The page isn't part of the published build. `node tools/art/render.mjs tools/characters/sheets.ts` redraws the five pictures above.

**Use it.** `src/scenes/art/character.ts` is the whole interface. Nothing keeps time: the caller passes it.

```ts
const who = character(seed, "human"); // or "long table"
const pose = poseAt(who, now, "wary", talkingMouth(line, msSinceTheLineBegan));
const pixels = toPixels(who.draw(pose), tints.amber); // or tints.green, or any "rrggbb"
```

A pose is an expression, one of four mouth shapes, one of three eyelid positions and a bob. Each is drawn the first time it is asked for and then kept.

**The Long Table, not Omnigrasp.** A gourmet race can carry a mood in its tasting feelers, head crest and side frills as well as its face, so an expression changes the outline. Omnigrasp's arms and freight would mostly fall outside a head and shoulders.

**How well the faces work.** At 4× they read as faces at once, and eyes, brows and mouth tell the four expressions apart. Gender reads mostly from lashes, brows, lips, jaw and facial hair. Faces differ more than in the first version, but the limits are:

- Humans still look straight ahead and are built the same way, so some look related. Hair, headwear and accessories set them apart more than faces do.
- A man with long hair and no beard, and many a nonbinary face, can be read either way. Under a hood or helmet only the face is left to tell.
- Piercings are the smallest details: a nose stud or brow ring is a few pixels, and a lip ring can pass for a tooth.
- Tattoos on deep skin, and stubble there, are low in contrast or grainy. A forehead sign can hide in a fringe's shadow.
- Age shows mostly as grey hair and a few lines.
- Dark skin with black hair is the dimmest portrait. It stays readable, with less detail than a fair face.
- White and fair hair can show as flat bright shapes, and a headwrap can read as hair with a band.
- The Long Table hold up better than the humans. Their weak points are a crowded nose, feelers and mouth, and feelers that cross the cheeks when pleased or alarmed. A banquet collar hides lobes and locks, so those wear no rings or beads with it.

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
