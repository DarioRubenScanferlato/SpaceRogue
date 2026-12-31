# Art style

**Accepted by the owner (T286).** Start with the generated ships and the space port. The owner’s latest instruction takes precedence. Keep this page limited to references worth copying.

![Space port with a ship crossing the ring, a service bay and a marked approach](pictures/t179-glass-ring3.png)

## Camera and scale

- Draw ships and their modules straight from above. Follow `src/scenes/art/generatedShip.ts` for the hull, drives and mounts. Keep the nose lit and the drives shaded.
- For scenery, use the angle in `src/scenes/art/station.ts`. Show the roof and the front wall below it. A parapet, vents and a shadow under the lip establish the depth. Keep the same viewing angle across the scene.
- Draw every diagonal in scenery through `src/scenes/art/ground.ts`. Give directions and lengths on the ground, and let it work out the slope. Parallel lines stay parallel, uprights stay upright, and a pipe or ramp is as wide after a turn as before it. A slope picked by eye looks wrong beside the others (T282).
- Put a generated ship in the first sketch. Size the berth to that ship, the loading door to the freight, and the shop to neighbouring station buildings. Compare doors, windows and people across the entire picture. A small shop should occupy one part of a station.
- Match the ship’s pixel size. Enlarge by whole numbers with sharp edges. Keep installed modules at the current cell resolution and use small highlights, seams and shadows to separate their moving parts.

## Layout

Trace how a ship comes in, where it stops and how someone gets from the berth to the door. In the reference, the approach crosses the ring, the bay sits below the deck, and the markings lead into the entrance.

- Let the site determine the angles. Follow a bend in a ring, step a row of buildings back from a ramp or run a crane diagonally over a bay. Keep connected pieces aligned with each other. Leave open space for movement.
- Give goods a physical connection to the site. Run hoses from tanks to pumps, stand pallets on a loading dock and carry freight through a door or under a hoist. Show a contact shadow where each piece touches the deck (T282).
- Make signs part of the building or equipment. Use a fascia, engraved number, lit window or sign supported by posts. Give a sign depth and the angle of the wall it is on. Use thick letters in a warm off-white, on a board in the building’s own colours (T282). Keep words short and few. Hide the lettering for a moment and check that the place and activity still read.
- For an event, choose one detail that tells the joke. Leave space to fly around the toll barrier. Put the two auction lots under lights and show one rattling. Add a person for scale where the story calls for one.

## Materials and light

- Choose an alloy from `src/scenes/art/shipPalettes.ts` for each object. Build surfaces from neighbouring tones, with a trim colour and a few bright lamps or panes of glass.
- Light the top and left of scenery. Shade the lower and right edges. Use a deeper shade of the material for outlines. Near-black works on grey metal (T272).
- Break up metal with recessed channels, panel seams, ribs, vents and light wear. Raised parts cast shadows. Keep starting hulls in plain primer (T258).
- Keep background contrast and saturation below the ship and controls. Compare at play size with the interface showing.

## Interface

- Use the same rectangular cells for module charge, stored energy and power allocation in the ship panel and combat. Empty cells are dark blue and full cells light blue (T274).
- Start control proposals from game screenshots. Keep the game’s type, colours and spacing. Use the same materials and lighting on icons, choosing the clearest angle at their displayed size.

## Before drawing a set

1. Check [content approval](../../AGENTS.md#tracking-progress). Only draw confirmed content.
2. Draw one sample alongside the relevant ship or station at game size.
3. Check scale, shadows and the path through the scene. Show the comparison to the owner before expanding the set.
