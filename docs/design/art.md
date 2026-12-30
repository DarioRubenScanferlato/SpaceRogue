# Art

How to get pixel art for the game. This is the spike's comparison and recommendation (T71), and what the owner decided (D24).

## Procedural ships (T142)

The supplied ship generator draws the exterior from a seed. A shared cross-section describes the solid body before wings, engines or decorative details are added. Fit complete cells in this region and check the equipment and expansion options before accepting a ship. Growing up or left shifts the deck origin so installed equipment stays on the same hull pixels.

At selection the exterior is visible until hover. The port and battle reuse the same hull. Installed modules use the host palette, with eight pixels per cell and fixed lighting as parts rotate (T143). Loose stock and the wiki use the same machinery on a neutral grey palette. Each part has a frame in its type's colour and its own mark, in `src/scenes/art/moduleMarks.ts` (T192). Hover the top-bar ship to see the exterior, an enlarged deck and current equipment (T144).

![Surge core, Rail driver and turned Cargo rack on Onyx Grist’s Hymn](pictures/t143-port.png)
![The same equipment on Fathom Lantern-7A](pictures/t143-battle.png)

![Three generated ships](pictures/t142-fleet.png)
![Deck preview](pictures/t142-hover.png)
![Expanded deck and moved gun](pictures/t142-port.png)
![The same rail driver in combat](pictures/t142-inspect.png)

## Recommendation

**Draw modules, ships, icons and effects in code, with one palette. Try an image service for backgrounds and event pictures.**

The owner's decision (D24): go on with this style, and:

- a bit less saturated;
- modules use the lighter grey of the ship's edge instead of the dark grey, so a ship has one consistent colour;
- the background is good. Make the planet vary in colour, size and position.

The owner asked for cells of 32 pixels (D24). These are the samples of that:

![10 objects and 5 icons](pictures/d24-objects.png)

![The size the game would show](pictures/d24-in-game-size.png)

`node tools/art/sample.mjs` draws them again. Each sprite is a few shape commands. The code adds the outline, the light edge and the shadow, so they stay consistent. A module's plate follows its shape, so any of the 17 module shapes works.

The limit: every module and enemy needs its own few lines, written and looked at by hand. That is manageable for about 60 modules and 7 enemies. Scenes with people, wrecks or landscapes are where this method stops working well.

## Owner's notes on the first art

From T72. The [T114 comparison](../tracker/tasks/T114-redraw-sprites.md) shows the redraw against the original sheets.

- A player ship's edge doesn't have to follow the grid. Modules sit on the grid, but the hull can be rounder or more triangular and bridge its concave corners.
- The colours are still a bit too saturated, and the grey should carry a slight tint.
- The brown, red and purple enemies don't look like ships: the shapes are bad and the guns too big.
- The last picture on the task is bad. Don't draw like that.

## Module inspection (T173)

Hover a module to see its current statistics and the perimeter of its occupied cells. Weapons use red and shields use cyan. Reactors use amber, cargo bays blue, thrusters green, drone ports pink and utilities violet. Keep the module type in text too.

Highlight mechanics only in descriptions, never in ship mod or module names (T175). Flicker screen is an ordinary shield. Its name does not imply the Screen mechanic.

Clicking a hover target pins its details until an outside click. Moving across another target must leave pinned details intact. Clicking another target can switch the pin. Apply this interaction to blueprint, mechanic, ship mod and consumable hover details as those views are added (T174–T177). Keep purchases on their own controls.

## The art in the game

Player hulls bridge gaps between rows. Dark sockets mark the playable cells. The armour follows the outer edges of the grid, so extending the grid also changes the hull.

Every picture in the game is drawn by code in `src/scenes/art/`. A module's sprite follows its shape, and its drawing shows what it does. `node tools/art/gallery.mjs` draws the sheets below.

![Every module](pictures/sprites-modules.png)

Every enemy comes from the ship generator (T193), in `src/scenes/art/fleet.ts`. Event fights and station guards keep one look per kind. The Dreadnought has its own dark, broad hull and the Wooden frigate is planked.

![The player's three hulls and the nine enemies plus the Dreadnought](pictures/sprites-ships.png)

![Ship mods, trade goods and events](pictures/sprites-pictures.png)

**Event pictures (T194).** Each event is its own scene in `src/scenes/art/eventArt.ts`, with no sky or frame. Props are drawn like the station, by `sculpt.ts`: extruded plates with lit edges, glazed walls and an outline. Suns, rocks and gas are lit and dithered. Ships and stations come from their generators. The owner rejected flat shapes as looking drawn in a paint program.

**Backgrounds.** The port and the shops each have their own sky, in `src/scenes/art/backgrounds.ts`. Each place in a run gets its own planet, in colour, size and position.

**Source and licence.**

| Asset | Source | Licence |
| --- | --- | --- |
| Modules, ships, icons, event pictures, backgrounds | Written for this project, in `src/scenes/art/` | The project's own. No outside art |
| Palette | [Endesga 32](https://lospec.com/palette-list/endesga-32), with less saturation | The page states no terms. A list of colours |
| Text | The system font | Comes with the player's computer |

## Which method for what

| Element | Method | Why |
| --- | --- | --- |
| Modules | Code: plate from the shape, a drawing on top | No pack or service fits our shapes exactly |
| Player and enemy ships | Code | Must match the modules and the enemy drawings |
| Icons for resources, ship mods and goods | Code | Small and simple |
| Shots, shields, explosions | Code, animated in Phaser | They follow battle events |
| Space backgrounds | Code, as in the sample, or an image service | Code gives nebulae and planets for free. A service gives more character |
| Port, shop and event pictures | An image service, or an artist | Scenes are hard to draw with shape commands |
| Text | The system font, as now | A pixel font is a separate choice, not looked at |

## Image services

Read on 24 December 2026 from their own pages. None has been tried.

| | [Retro Diffusion](https://www.retrodiffusion.ai/) | [PixelLab](https://www.pixellab.ai/) |
| --- | --- | --- |
| Price | [0.05 to 0.26 dollars an image](https://www.retrodiffusion.ai/pricing). 0.50 dollars free, no card | Not stated on the pages read |
| Who owns the pictures | "You own your outputs and can use them in personal and commercial projects alike." | "You retain ownership of any content you create using PixelLab." ([terms](https://www.pixellab.ai/termsofservice), which also bind you to the Open RAIL-M licence) |
| Largest picture | Up to 512x512, or 384x384 for scenes: its own pages differ | Up to 792x336. Has a tool for layered backgrounds that loop |
| MCP server | `https://mcp.retrodiffusion.ai/mcp`, API key | `https://api.pixellab.ai/mcp`, API token |

Neither makes a 1280x720 picture directly, so a background would be made at 320x180 and shown 4 times larger.

**MCP:** if you want to try one, I'd start with Retro Diffusion, because the price is stated and the free balance covers a few tries. You create the account and key, and I add the server to T3 Code. No MCP is needed for the code-drawn art.

## Ways to make it

| Way | Tools | Effort | Consistency | Catch |
| --- | --- | --- | --- | --- |
| Sprites as text in the code | A text editor. An agent can write them | Low per icon, medium for an enemy | High: one palette, one grid | Simple shapes. Large pictures are not practical |
| Draw our own images | [Piskel](https://www.piskelapp.com/) (free) or [Aseprite](https://www.aseprite.org/) (paid) | High, and needs someone who can draw | High if one person does it | An agent can't use these editors well |
| Sprite packs | Download | Low | Low: each pack has its own size, palette and view | No module sprites in our shapes |
| Background generator | [Deep-Fold](https://deep-fold.itch.io/space-background-generator) | Low | Good within backgrounds | Its colours need matching to ours |
| AI image generators | A paid service, usually | Medium, mostly clean-up | Low. My judgement, not tested | Terms differ by service. Not researched |

## Sprite packs

Checked on 24 December 2026. "Page read" means the licence was read on the pack's own page. "Listing only" means it comes from a search result, because the site refused automated reading: open the page before using the pack.

| Pack | What is in it | Licence | What it asks of us | Checked |
| --- | --- | --- | --- | --- |
| [Kenney Pixel Shmup](https://kenney-assets.itch.io/pixel-shmup) | 128+ top-down ships, terrain, interface pieces | CC0 1.0 | Nothing. Credit appreciated | Page read |
| [Aim studios Spaceships](https://aim-studios.itch.io/spaceships) | 6 alien ships, 64x64 | CC0 1.0 | Nothing. A link is appreciated | Page read |
| [Lo-Fi Stellar Skirmish](https://kpdwyer.itch.io/lo-fi-stellar-skirmish) | 15 ships, power-up icons, effects, a pixel font, 8 to 32 px | CC0 1.0 | Nothing stated | Page read, not its licence file |
| [PixelwolfOG space shooter](https://pixelwolfog.itch.io/pixel-space-shooter-assets) | Small ships. The page's contents list is unclear | CC0 | Nothing. Credit appreciated | Page read |
| [Master484 16x16 ships](https://opengameart.org/content/1616-ship-collection) | 95 ships and stations, 5 colour sets | CC0 | Nothing | Listing only |
| [Scrittl Spaceship Set](https://opengameart.org/content/spaceship-set-32x32px) | 32x32 ships | CC0 | Nothing | Listing only |
| [Deep-Fold Pixel Space Backgrounds](https://deep-fold.itch.io/pixel-spacebackgrounds) | Ready-made backgrounds, at least 5 dollars | Own terms | Use in games is allowed. Don't share the files on their own | Page read |
| [Deep-Fold generator](https://deep-fold.itch.io/space-background-generator) | Makes backgrounds, pay what you like | Own terms | Images are free to use, not to share on their own. Credit not required | Page read |

CC0 means public domain: we may change the art and sell the game, with no credit.

If a pack is wanted for one thing, the best fit is enemies from one CC0 pack only, turned to face left. A quarter turn keeps pixel art sharp.

## Size

The canvas is 1280x720. A grid cell is now 40 px in the port and 30 px in a battle, and smaller for tall ships: 33 px and 24 px for a grid of 5 rows.

- **A cell is 32x32 pixels, shown at that size** (the owner's choice, D24).
- The port's cells shrink from 40 to 32 px.
- In a battle a ship of 4 rows is 128 px tall and the space for it is 124, so the screen needs rearranging (T72).
- Enemies are 6 by 5 cells at most today: 192x160, a little larger than now (180x150).
- Backgrounds drawn by code can be made at 1280x720.
- The window scales the whole canvas by any factor. Phaser 4's `smoothPixelArt` setting is meant for that and leaves text smooth. It has not been tried here.

## Palette

[Endesga 32](https://lospec.com/palette-list/endesga-32): The starting palette for metal, fire and energy. T114 uses blue-grey steel and reduces saturation across the sprites. The page states no terms. The samples use it, with one colour ramp for each module type, close to the colours the screens use now.

## Full-run feedback (P04)

Improve the visual finish and sense of flying through space. Explore original fighters with splayed wings and a map with several hyperjump destinations.

## Interface after the generator pass (T145, T146)

Match the tool’s cream text on petrol blue, mint meters, amber primary actions, cyan focus and 44-pixel guide mesh. Use locally packaged Chakra Petch for labels and IBM Plex Mono for controls. Keep the deck at six times the source pixel size in shops, with a separate packed equipment list and narrower stock cards.

![Ship choice](pictures/t145-fleet.png)
![Outfit](pictures/t145-port.png)
![Route](pictures/t145-map.png)
![Combat](pictures/t145-battle.png)

## Enemies, damage and stations

- **D43:** Enemies are themed by faction, with shared colour and shapes and different classes and strengths. Generation picks a faction, then builds a ship from that faction's rules.
- **T171** Enemy ships should match the player ships’ pixel scale, colours, shading and mechanical detail when seen together in battle. The generators may differ.
- **D44:** Visible damage on generated hulls is approved.
- **D45:** Stations get the proposed scenery. On leaving a port, hide the shop interface and show the full station for 3 to 5 seconds while the ship undocks and flies off screen.

## Inventory and stations (T161, T165, T176, T179)

Show owned ship mods as icons in the pinned ship panel. Hover reveals the name and effects, and clicking pins the details until an outside click. Keep discarding separate.

T179 owner review requires a single continuous flight deck with a visible route into a station entrance. Enlarge the individual structures, including the terminal, habitat rings and industrial buildings. Give parked ships distinct spaces on the deck. Use the procedural ship palette, directional shading, panel seams, glass and illuminated details throughout, including the maintenance equipment. Keep a slight overhead tilt to show the walls. Follow the departing ship across the station with the sky fixed behind it. Preserve the compact event station separately for T226.

T179 requires an east-facing entrance where the apron joins the station, with the deck flowing into an opening in the station itself. Avoid placing a freestanding gate between two intact structures. During departure the two welding heads travel along the seams with staggered bursts of light and sparks. The pad buildings share the station’s stepped towers, curved glass, slanted window frames and directional shadows. The port seed varies the glass tunnel, floodlights, side barriers and control booth. Keep the approach markings visible through the glass. Match the tunnel perspective to the apron and extend the glazing to the station entrance.

## Shop module previews (T186)

Use the fitted module sprite and current ship palette on sale and blueprint cards. Every offered cell occupies 32 pixels at the reference resolution. Preserve gaps, show the occupied count and draw a subtle cell grid. Enlarge the preview area if future modules exceed it. The ship view retains its own deck scale.

## Owner revisions awaiting implementation

T206 removes glow from text, including ship selection.
