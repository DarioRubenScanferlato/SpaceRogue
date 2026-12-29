---
id: T216
title: Add the approved drone ports and the Scrapper tender
epic: E4
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

The Act 1 Scrapper tender starts with two drones firing three seconds apart and launches a third below half hull. Aim a gun by clicking its name and a numbered drone. Removing a drone permanently reduces incoming fire but delays damage to the tender. A win has a 30% chance to offer one of the three new ports. Ember applies Overheat through bare hull, Needle pierces shields and Shield tender restores a missing point. Each launch consumes one unit.

**Balance** Across 45,000 reference fights without targeting, the tender averaged 29.2 seconds and 10.4 hull damage, within the rating 2 target. Map ratings now progress from 1–3 to 5–6 and 8–9, with bosses at 4, 7 and 10. These are provisional bands. Unupgraded starter ships are a poor proxy for later fleets, and Act 3 standard fights did not consistently exceed Act 2 in the stress test. I recommend keeping the tender at 2 and revisiting later ratings alongside T81.

**Check in beta** Power the ports, then compare concentrating fire on the tender with picking off its drones. Chrome screenshots used staged stock, a generated ship with all three ports, a seeded reward and a separate below-half start. Victory and defeat are covered in tests. No blocking question.

![Three new ports beside the deck](../../design/pictures/t216-store.png)
![All three friendly drones launched and the laser aimed at tow drone two](../../design/pictures/t216-airborne.png)
![The third tow drone launched below half hull](../../design/pictures/t216-reserve.png)
![An Ember port offered on victory](../../design/pictures/t216-result.png)

## Goal

Add the three approved drone ports and the drone enemy that waited for drone rules.

## Requirements

- Ember, Needle and Shield tender drone ports.
- Scrapper tender. The owner asked to add it once drones worked, which they now do, and to rebalance challenge ratings across the three acts.
- Its reward can give one of the new ports.
- Follow each entry in `docs/content/` and the owner comment on it. Where a comment changes the entry, build the changed version and update the entry's text.
- Check the live code first. Don't add a `Rejected` or unreviewed entry.
- If an entry or comment needs a design choice it doesn't settle, ask the owner and carry on with the others.
- Mark what you add `In game`, keep reviews, ratings and comments, and run `npm run docs`.
- Art matches the procedural ships and stations.

## Done when

- Each port launches, spends a drone unit and can be targeted, and the Scrapper tender can be fought to victory and defeat.
- `npm run sim` shows the tender within the difficulty of its rating.
- Tests cover each new effect, and `npm test` and `npm run typecheck` pass.
- The review brief has in-game screenshots of the new content.

## Progress log

- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Added Ember, Needle, Shield tender, the seeded Scrapper tender encounter, individual targeting, drops and act ratings. Chrome checked active ports, target two, third launch and reward. Docs, build (size warning), typecheck, 575 tests, sim and fleet comparison passed. T81 remains the actual later-act balance pass.
