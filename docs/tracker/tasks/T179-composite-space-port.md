---
id: T179
title: Rebuild space port art from composite structures
epic: E8
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

**Does the glass now meet the station at the right angle?** The supports follow the same vertical projection as the terminal walls. The roof tapers with the runway and ends at each habitat’s curved edge. The shaded near wall shows the height of the roof. I recommend keeping the glass light enough to see the arrows.

Choose a ship and leave the port to watch the crossing. The glass appears on some seeds. I checked three departures through map arrival in desktop Chrome. Acceptance covers the visuals and motion.

![Seed 11 · terminal and approach](../../design/pictures/t179-glass-gate11.png)
![Seed 11 · roof reaches the silver habitat](../../design/pictures/t179-glass-ring11.png)
![Seed 2 · lit approach](../../design/pictures/t179-glass-ring2.png)
![Seed 2 · glass meets the curved wall](../../design/pictures/t179-glass-away2.png)
![Seed 3 · glass beside the barriers](../../design/pictures/t179-glass-ring3.png)

## Goal

Make space ports fit the player ship pixel art style.

## Requirements

Replace the lateral view with a near top-down view tilted enough to show vertical depth. Rethink procedural generation around connected composite structures. Match the spaceship tool’s design philosophy, palette, materials and atmosphere.

## Done when

Show several seeded in-game ports and undocking views. Check depth, structural variety, readability and visual consistency with ships.

## Owner note

The perspective on the glass tunnel is wrong, and the tunnel should continue until the station

## Progress log

- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Replaced lateral scenery with three connected station layouts. A failing palette-selection test led to a single seeded palette draw. Verified 48 seeds for connectivity and clipping. Chrome checked shopping and undocking across multiple seeds. Build, typecheck and tests passed. Motion still needs owner review.
- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Enlarged the landing strip, reduced player scale and added parked ships with animated repairs. Verified seeds 1, 5 and 11 through shopping, undocking and map arrival in Chrome. Build, typecheck and tests passed. Owner to judge motion and scale.
- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Rebuilt the entire port at native pixel pitch across multiple screens. The camera now follows departure past different districts. Verified original berth surface, connectivity, dimensions and deterministic generation. Chrome played seeds 1, 5 and 11 through arrival on the map. Build, tests and typecheck passed. Scale and pace await review.
- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Replaced repeated pads with one continuous deck and a visible airlock, drew new ship-palette repair rigs and enlarged individual station structures. Updated the art guide. Reproduced deck gaps and invisible arrows before fixing both. Verified geometry, approach clearance and contrast. Played seeds 1, 2, 4 and 11 through undocking and map arrival in Chrome. Build, typecheck and all 542 tests passed. Owner to judge visual fit and motion.
- 2026-12-29, `main`. Blend the apron into the ring and animate the welding heads.
- 2026-12-29, `main`. Opened the near rim onto a continuous marked path. Added moving torch tips, alternating light and sparks. Verified the three seeded departures in Chrome, geometry, typecheck and 669 tests. Owner to assess the entrance and motion.
- 2026-12-29, `main`. Move the entrance east into the actual pad and station junction.
- 2026-12-29, `main`. Moved the gate to the east junction with a ribbed passage into the station. Confirmed geometry, three seeded Chrome departures, typecheck and 675 tests. Owner to assess the junction and motion.
- 2026-12-29, `main`. Cut the apron into the actual habitat geometry and remove the separate gate.
- 2026-12-29, `main`. Removed the separate gate. Carved a continuous deck through the station geometry to the habitat. Verified the surface across the seam and played three departures to the map in Chrome. Build, typecheck and 676 tests passed. Owner to assess the transition in motion.
- 2026-12-29, `main`. Integrate pad buildings with the habitat and vary lighting and entrance details by seed.
- 2026-12-29, `main`. Rebuilt the terminal with station geometry, slanted glazing and shadows. Added seeded floodlights, booth, side barriers and glass tunnel. Reframed the roof after a cropped first pass. Chrome checked seeds 1, 4 and 11 through map arrival. Build, typecheck and 678 tests passed. Owner to assess lighting and motion.
- 2026-12-29, `main`. Align the tunnel ribs with the station projection and carry glass to the habitat.
- 2026-12-29, `main`. Projected the tunnel vertically and extended each pane to the curved entrance. Verified the last glazed pixel and intact wall, three Chrome departures through map arrival, build, typecheck and 682 tests. Owner to assess the perspective.
