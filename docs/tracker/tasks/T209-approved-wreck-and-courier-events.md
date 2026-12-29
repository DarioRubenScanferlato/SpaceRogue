---
id: T209
title: Add the approved courier, pilot, weapon rack and outpost events
epic: E5
kind: build
status: todo
depends_on: [D54]
version: beta
---

## Review brief

All four events now appear in the beta. Research outpost grants the first reactor +0.5 energy/s with 70% probability. All reactors then burn fuel 25% faster. Otherwise the first loses two storage and you get 10 credits. Removing that reactor transfers the entire change (D54). Sell logs for two fuel and receive 10 credits, or leave unchanged.

**Review**. I recommend accepting the four encounters. No design decision remains. The outpost’s effect on whole-run survival is unmeasured.

To reproduce, take the first ship and bonus. Visit the first event on seeds 23 and 160 and choose tuning. Seed 58 goes through Surgical drones (leave), the courier (carry), then a shop for 24 credits and eight freed spaces. On seeds 71 and 19 choose the first option for a later-tier module. All screenshots use actual seeded outcomes. Tests cover insufficient resources and the transfer after packing a reactor.

![Seed 23. Tuning odds, fuel cost and sensor logs](../../design/pictures/t209-tuned.png)
![Higher output and faster burn for the run](../../design/pictures/t209-tuned-win.png)
![Seed 160. Lost storage and compensation](../../design/pictures/t209-cap-win.png)
![Seed 58. Take the consignment or open it](../../design/pictures/t209-crates.png)
![Eight cargo locked until delivery](../../design/pictures/t209-cargo.png)
![Shop releases the space and pays 24 credits](../../design/pictures/t209-delivery.png)
![Seed 71. A pilot needs six fuel](../../design/pictures/t209-pilot.png)
![Install the offered Idle-charge screen](../../design/pictures/t209-pilot-win.png)
![Seed 19. Risk hull or spend fuel disarming the rack](../../design/pictures/t209-rack.png)
![Pack the Spike driver for 12 cargo](../../design/pictures/t209-rack-win.png)

## Goal

Add four approved events: Sealed crates, Stranded pilot, Wired weapon rack and Research outpost.

## Requirements

- Sealed crates needs cargo that stays until the next shop and pays out there. The owner removed the trap and the contraband.
- Stranded pilot and Wired weapon rack give later-tier modules.
- Research outpost changes reactor output, fuel burn or energy cap for the rest of the run.
- Follow each entry in `docs/content/` and the owner comment on it. Where a comment changes the entry, build the changed version and update the entry's text.
- Check the live code first. Don't add a `Rejected` or unreviewed entry.
- If an entry or comment needs a design choice it doesn't settle, ask the owner and carry on with the others.
- Mark what you add `In game`, keep reviews, ratings and comments, and run `npm run docs`.
- Art matches the procedural ships and stations.

## Done when

- All four can be met in a seeded run, and every choice and outcome works, including too little fuel or cargo space.
- Tests cover each new effect, and `npm test` and `npm run typecheck` pass.
- The review brief has in-game screenshots of the new content.

## Owner note

There's no such thing as a "Later" weapon, it's something that was added by you in the wiki without my approval. Weapons have rarities. If you mean all tiers except starting, then say non-starter.

## Progress log

- 2026-12-28, `main`. Started implementation.
- 2026-12-28, `main`. Implemented Sealed crates, Stranded pilot and Wired weapon rack. Confirmed cargo, payment, module installation and packing on three seeded Chrome runs. Docs, build (existing size warning), typecheck and 611 tests passed. Resume after D54 with Research outpost, its seeded outcomes, tests, art and review evidence.
- 2026-12-28. Owner clarified D54 in chat. Apply the full output or storage change to the first installed reactor and transfer it if removed. The fuel penalty applies to all reactors. Ready to resume.
- 2026-12-28, `main`. Started implementation.
- 2026-12-28, `main`. Completed Research outpost per D54. Verified both tuning outcomes, the updated courier delivery route, pilot installation and rack packing in beta Chrome. Docs, build with existing chunk warning, typecheck and 624 tests passed. No full-run tuning study.
