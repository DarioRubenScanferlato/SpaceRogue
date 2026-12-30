# Art style

**Draft (T286), not yet accepted.** Read this before drawing anything. [art.md](art.md) records how the current art works; this file says what new art must look like.

## References

| Picture | Standing |
| --- | --- |
| Ships: `src/scenes/art/generatedShip.ts`, `shipPalettes.ts` | Good. Copy this. |
| Space port: `src/scenes/art/station.ts` | Good. Copy this. |
| Modules: `installedModule.ts` | Acceptable. Needs more detail. |

![The target: the space port](pictures/t179-glass-ring3.png)

## Camera

- **Ships and modules** are seen straight from above, as a plan. Never draw a side view.
- **Stations, scenery and backgrounds** are seen from above at an angle, so the walls show. In `station.ts` the floor is slightly foreshortened, everything has a height, and the walls hang below the roofs. No pure side view, no diamond isometric.
- **One view angle.** Scenery matches the station's: you see plenty of each roof, not mostly the front wall (owner, T282 and T286). A building's roof is about two thirds as deep as it is wide, with a parapet and some plant on it so it reads as a roof.

## Colour

- Take colours from the alloys in `shipPalettes.ts`.
- One alloy to an object, with its own trim and accent. Lamps and glass are the few bright points.
- A background is darker and quieter than whatever sits on it.
- Hold back saturation and contrast. Scenery should sit softer than a bright sign (owner, T282 and T286).
- Edge an object with a darker shade of its own colour, not black. A near-black edge is still right for grey material: don't overcorrect (owner, T272).

## Surfaces

- A metal surface is never one flat colour. Build it from neighbouring tones of its alloy.
- Edges: top lit, bottom shaded. Scenery is also lit on the left and shaded on the right; ships are lit towards the nose.
- Break up plates with panel seams, ribs, vents, recessed channels, hatches and light wear.
- A raised part casts a shadow on what is under it.
- Walls carry windows, mullions and lamps.
- The one exception is a starting hull, which is plain primer on purpose (T258).

## Form

- Light comes from above.
- Build an object from parts at different heights: hull, drives, bridge, mounts. A rectangle with stripes on it is not a ship.
- Follow the shape of the site. Vary angles and offsets so buildings and stock do not all line up with the screen. Connect merchandise to the station with loading bays, walkways or service lines. Check the scale of a shop against neighbouring doors, ships and people (owner, T282 and T286).
- Jokes and faction marks are built into the structure and shaded like it, not pasted on.
- Same art pixel size as the generated ships, scaled by whole numbers, never smoothed.

## Interface

- Use the same rectangular cells for module charge, stored energy and power allocation in both the ship panel and combat. Empty cells are dark blue and full cells light blue (owner, T274).
- A proposal for new controls starts from screenshots of the game and matches its visual style (owner, T277).

## Scenes

Proposed with the T286 examples. A picture that tells a situation, such as an event's, has:

- **A place.** A deck, platform or station that the props stand on. Nothing floats on black unless the story says it does.
- **Built things with walls**, seen at the scenery angle, beside ships seen from above.
- **One detail that tells the story**, readable without the text: the half-inflated booth, the rattling lot.
- **A figure** where people are part of it, so the size of everything else reads.

## Scenery helpers

| File | What it draws |
| --- | --- |
| `src/scenes/art/structures.ts` | `platform`, `block`, `cylinder`, `dome`, `mast`, `dish`, `pylon`, `sign`, `containers`, `figure`. Each takes one alloy and brings its own outline and shadow. `stamp` does the same for a one-off shape, `soften` takes colour and contrast out of a finished picture, and `block`'s `bare` leaves a roof clear for a pad or a pallet. |
| `src/scenes/art/yard.ts` | `ammoBox`, `partPallet`, `drone`, `fuelPump`: what a mart has lying about. |
| `src/scenes/art/lettering.ts` | Five by seven letters for signs. |
| `src/scenes/art/relief.ts` | Raised detail on things seen from straight above. |

Line pieces up by their `base`, the row their front stands on, and draw from the back to the front. `tools/art/showcase.ts` is the worked example: `OUT=<folder> node tools/art/render.mjs tools/art/showcase.ts`.

## How to work

1. Start from a generator: extend `generatedShip.ts` or `station.ts`, or build scenery from the helpers above. Hand-placed `box()` and `part()` calls give the flat look.
2. Draw one sample first.
3. Render it beside a reference at game size and compare.
4. Show the owner that comparison before drawing the rest of the set.

Content still needs the owner's approval before any art is made for it ([art approval](../../AGENTS.md#tracking-progress)).
