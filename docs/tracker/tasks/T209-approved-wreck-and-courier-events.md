---
id: T209
title: Add the approved courier, pilot, weapon rack and outpost events
epic: E5
kind: build
status: done
depends_on: [D54]
version: beta
---

## Review brief

The Wired weapon rack now says “non-starter weapon”, matching its reward pool. Weapon wiki entries identify whether they belong to the starting pool; rarity remains separate. The event implementation and generated catalogue correction are on main (commit `3203934`). The wiki terminology edits are in the owner checkout. Accepting this means the corrected wording is clear.

Chrome seed 3 showed the two rack choices and their revised wording. The existing event screenshots below show the other choices and outcomes. Their implementation was not replayed for this terminology change.

![Wired weapon rack wording on seed 3](../../design/pictures/t209-non-starter.png)
![Seed 23. Tuning odds, fuel cost and sensor logs](../../design/pictures/t209-tuned.png)
![Seed 58. Take the consignment or open it](../../design/pictures/t209-crates.png)
![Seed 71. A pilot needs six fuel](../../design/pictures/t209-pilot.png)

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

- 2026-12-29, `codex/t209-non-starter`. Started the owner-requested terminology correction.
- 2026-12-29, `codex/t209-non-starter` (3203934). Corrected the event and generated catalogue wording; retained rarity and replaced weapon tier fields with starting-pool labels in the owner wiki. Verified the rack in Chrome on seed 3, generated docs, 667 branch tests and typecheck. The other event outcomes were not replayed for this text change; Merged into main.
