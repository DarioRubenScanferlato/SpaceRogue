# Art

SpaceRogue draws its pixel art in `src/scenes/art/` (D24, T196). Game textures, tracker illustrations and gallery sheets share the same renderers. Use muted metal with a slight tint, directional light and a few bright points for windows, instruments and energy.

## Procedural ships (T142)

The supplied ship generator draws the exterior from a seed. A shared cross-section describes the solid body before wings, engines or decorative details are added. Enemies are drawn from it directly. A player hull fills its one-pixel nicks (`src/game/frame.ts`), and deck cells must fit that plating. Check the equipment and expansion options before accepting a ship. Growing up or left shifts the deck origin so installed equipment stays on the same hull pixels.

At selection the exterior is visible until hover. The port and battle reuse the same hull. Installed modules use the host palette, with eight pixels per cell and fixed lighting as parts rotate (T143). Loose stock and the wiki use the same machinery on a neutral grey palette. Each part has a frame in its type's colour and its own mark, in `src/scenes/art/moduleMarks.ts` (T192). Hover the top-bar ship to see the exterior, an enlarged deck and current equipment (T144).

## Owner's notes on the first art

Let the hull bridge concave corners in the grid. A curved or triangular edge can enclose a rectangular deck. Keep the ship silhouette readable and the guns in proportion. The [T114 comparison](../tracker/tasks/T114-redraw-sprites.md) preserves the review and samples.

## One machine per module (T192)

The owner asked that a module read as one unit: "Reactors should look like a cohesive unit, not many separate cells", with no copy-pasted tiles. `installedModule.ts` draws one body over the whole footprint and one piece of machinery per type that reaches all its cells. New modules need only a mark in `moduleMarks.ts`.

## Module inspection (T173)

Hover a module to see its current statistics and the perimeter of its occupied cells. Weapons use red and shields use cyan. Reactors use amber, cargo bays blue, thrusters green, drone ports pink and utilities violet. Keep the module type in text too.

Highlight mechanics only in descriptions, never in ship mod or module names (T175). Flicker screen is an ordinary shield. Its name does not imply the Screen mechanic.

Clicking a hover target pins its details until an outside click. Moving across another target must leave pinned details intact. Clicking another target can switch the pin. Apply this interaction to blueprint, mechanic, ship mod and consumable hover details as those views are added (T174–T177). Keep purchases on their own controls.

## The art in the game

Dark sockets mark the playable cells, in a shallow recess in the plating. The armour belts follow the hull's own outline.

**Player hulls grow (T258).** A starter wears a neutral primer, with one engine bell and no wings, turrets or greebles. Its hull and cockpit are the seed's. Station rewards add components, drawn by `src/scenes/art/shipParts.ts` around the cells they brought, each in its reward's own shape (T288, [the list](edge-rewards.md#how-they-look-t288)). The first reward paints the new hardware and a stripe in the seed's colours, and the second paints the whole ship. A component's equipment shows only while its module is installed.

**Starting silhouettes (T266).** Starters draw from the generator's nine hulls and four of their own: Hammerhead, Dumbbell, Ziggurat and Teardrop. Enemies and the ship lab keep the nine.

**Primer (T265).** The yard paints a starter grey, white, beige or dark grey, drawn from the hull's own seed in the drawing code, so it moves no gameplay roll. The seed's colours still arrive with the station rewards.

![Ship choice](pictures/t258-ship-select.png)
![A grown ship in combat](pictures/t258-combat.png)

`node tools/art/gallery.mjs` draws the sheets below.

![Every module](pictures/sprites-modules.png)

Every enemy comes from the ship generator (T193), in `src/scenes/art/fleet.ts`. Event fights and station guards keep one look per kind. The Dreadnought has its own dark, broad hull and the Wooden frigate is planked.

![Three opening offers and enemy examples across the three acts](pictures/sprites-ships.png)

![Ship mods, trade goods and events](pictures/sprites-pictures.png)

**Event pictures (T194).** Each illustrated event is its own scene in `src/scenes/art/eventArt.ts`, with no sky or frame. Props are drawn like the station, by `sculpt.ts`: extruded plates with lit edges, glazed walls and an outline. Suns, rocks and gas are lit and dithered. Ships and stations come from their generators. T291 uses the station’s platforms, people and freight to stage each joke. The gate leaves open sky above and below it. The two numbered auction lots sit under lamps, with only the second one shaking. Both sets live in `eventStages.ts`.

**Backgrounds.** The port and the shops each have their own sky, in `src/scenes/art/backgrounds.ts`. Each place in a run gets its own planet, in colour, size and position.

**Map shops (T282).** A shop on the map is a space convenience store, the Star Stop, drawn by `src/scenes/art/shopfront.ts` over the shop's sky at two screen pixels to one of the art's: a deep roof seen at the station's angle over a lit glass front with stocked shelves, a sign box along the front of the roof, a star on a pylon, fuel pumps and a parking deck with marked bays. Fuel lines lead to the tanks. Ramps join the bays to a raised dock with a freight crane, workshop doors, ship parts, ammunition and drones. Everything at an angle is placed on the ground and drawn through `src/scenes/art/ground.ts`. The shop's seed picks the metal, the store's width, the door and who is parked, with ships from the ship generator. With nothing picked up, the shop screen's lower left is a window onto it. Leaving shows the whole lot while your ship flies off. The space port keeps its station.

![The Star Stop with the shop open](pictures/t282-open.png)

**Icons (T195).** `baseIcons.ts` and `modIcons.ts` draw the resource instruments, ship mods, consumables and trade goods. Check their silhouettes at HUD scale. Keep unconfirmed proposals text-only.

**Chart and combat.** `starChart.ts` builds the seeded sky, galaxies, planet rings and asteroid belt. The route and its encounter markers sit above it. Weapon families in `shots.ts` select the trails, projectiles and beams animated in `effects.ts`. Effects follow the battle result.

**Sources.** The project draws its own art. The base ramps in `pixels.ts` adapt [Endesga 32](https://lospec.com/palette-list/endesga-32). Ships use the finishes in `shipPalettes.ts`. The two packaged fonts come from Fontsource under the SIL Open Font License.

## Interface after the generator pass (T145, T146)

Match the tool’s cream text on petrol blue, mint hull meters, amber primary actions, cyan focus and 44-pixel guide mesh. Follow the [energy colours](art-style.md#interface) for power and charge (T274). Use locally packaged Chakra Petch for labels and IBM Plex Mono for controls. Keep the deck at six times the source pixel size in shops, with a separate packed equipment list and narrower stock cards. Keep text free of glow (T206).

## Enemies, damage and stations

- **D43:** Enemies are themed by faction, with shared colour and shapes and different classes and strengths. Generation picks a faction, then builds a ship from that faction's rules.
- **T272:** Introduce the four new factions by reskinning existing enemies so the player meets each faction in battle. Some ships can keep their current appearance. See the [proposed mapping](../content/factions.md#how-they-sit-with-todays-five-families).
- **T171** Enemy ships should match the player ships’ pixel scale, colours, shading and mechanical detail when seen together in battle. The generators may differ.
- **D44:** Visible damage on generated hulls is approved.
- **D45:** Stations get the proposed scenery. On leaving a port, hide the shop interface and show the full station for 3 to 5 seconds while the ship undocks and flies off screen.

## Inventory and stations (T161, T165, T176, T179)

Show owned ship mods as icons in the pinned ship panel. Hover reveals the name and effects, and clicking pins the details until an outside click. Keep discarding separate.

T179 owner review requires a single continuous flight deck with a visible route into a station entrance. Enlarge the individual structures, including the terminal, habitat rings and industrial buildings. Give parked ships distinct spaces on the deck. Use the procedural ship palette, directional shading, panel seams, glass and illuminated details throughout, including the maintenance equipment. Keep a slight overhead tilt to show the walls. Follow the departing ship across the station with the sky fixed behind it. Preserve the compact event station separately for T226.

T179 requires an east-facing entrance where the apron joins the station, with the deck flowing into an opening in the station itself. Avoid placing a freestanding gate between two intact structures. During departure the two welding heads travel along the seams with staggered bursts of light and sparks. The pad buildings share the station’s stepped towers, curved glass, slanted window frames and directional shadows. The port seed varies the glass tunnel, floodlights, side barriers and control booth. Keep the approach markings visible through the glass. Match the tunnel perspective to the apron and extend the glazing to the station entrance.

## Shop module previews (T186)

Use the fitted module sprite and current ship palette on sale and blueprint cards. Every offered cell occupies 32 pixels at the reference resolution. Preserve gaps, show the occupied count and draw a subtle cell grid. Enlarge the preview area if future modules exceed it. The ship view retains its own deck scale.
