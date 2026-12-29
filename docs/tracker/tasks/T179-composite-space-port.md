---
id: T179
title: Rebuild space port art from composite structures
epic: E8
kind: build
status: todo
depends_on: []
version: beta
---

## Review brief

One continuous flight deck now leads to a recessed, illuminated airlock. Follow the marked ramp beside your ship. Crew, a baggage tug, a freight lift and two welding rigs give the terminal scale. The terminal, transit corridors, habitat drums and industrial blocks are larger individually. The repair equipment uses the same ship palette as the station.

Does the entrance read clearly from the launch stand, and do the repair rigs look like part of the station? I recommend keeping the single deck and checking the scale during the 4.5-second flyover. Pick a ship, take a bonus and leave the starting port. All six frames below are live beta gameplay. Acceptance covers the port artwork and departure. The entrance is scenery. The compact station remains separate for T226.

![Seed 2 · flight deck, ramp, airlock and maintenance equipment](../../design/pictures/t179-terminalgate2.png)
![Seed 2 · crossing the concentric habitat rings](../../design/pictures/t179-terminalring2.png)
![Seed 1 · contrasting blue markings on the yellow station](../../design/pictures/t179-terminalgate1.png)
![Seed 4 · twin habitation drums](../../design/pictures/t179-terminalring4.png)
![Seed 11 · crossing the transit concourse](../../design/pictures/t179-terminalaway11.png)
![Seed 1 · industrial buildings and power arrays](../../design/pictures/t179-terminaltowers1.png)

## Goal

Make space ports fit the player ship pixel art style.

## Requirements

Replace the lateral view with a near top-down view tilted enough to show vertical depth. Rethink procedural generation around connected composite structures. Match the spaceship tool’s design philosophy, palette, materials and atmosphere.

## Done when

Show several seeded in-game ports and undocking views. Check depth, structural variety, readability and visual consistency with ships.

## Owner note

the entrance should be made so youenter inside the ring from the landing pad. The transition from the landing pad to the station should be organically integrate the 2 elements.
Also, add some glow and small moving animations, for example on the repair arms, it should look like every once in a while they glow to weld something on the ship

## Progress log

- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Replaced lateral scenery with three connected station layouts. A failing palette-selection test led to a single seeded palette draw. Verified 48 seeds for connectivity and clipping. Chrome checked shopping and undocking across multiple seeds. Build, typecheck and tests passed. Motion still needs owner review.
- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Enlarged the landing strip, reduced player scale and added parked ships with animated repairs. Verified seeds 1, 5 and 11 through shopping, undocking and map arrival in Chrome. Build, typecheck and tests passed. Owner to judge motion and scale.
- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Rebuilt the entire port at native pixel pitch across multiple screens. The camera now follows departure past different districts. Verified original berth surface, connectivity, dimensions and deterministic generation. Chrome played seeds 1, 5 and 11 through arrival on the map. Build, tests and typecheck passed. Scale and pace await review.
- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Replaced repeated pads with one continuous deck and a visible airlock, drew new ship-palette repair rigs and enlarged individual station structures. Updated the art guide. Reproduced deck gaps and invisible arrows before fixing both. Verified geometry, approach clearance and contrast. Played seeds 1, 2, 4 and 11 through undocking and map arrival in Chrome. Build, typecheck and all 542 tests passed. Owner to judge visual fit and motion.
