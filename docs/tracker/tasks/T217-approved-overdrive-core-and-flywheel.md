---
id: T217
title: Add the Overdrive core and Flywheel barrier
epic: E4
kind: build
status: done
depends_on: [T203]
version: beta
---

## Review brief

**Keep both at the approved stock values for beta?** I recommend yes. Overdrive loses one hull per 15 seconds of actual output. Idle time pauses the countdown. Flywheel starts empty, gains two after each volley from a gun with at least five seconds of base cooldown and loses one every three seconds. It holds four and draws no power. Both have two provisional refits.

[See the paired results](../../design/shield-study.md#slow-volleys-and-reactor-wear-t217). A fast Pulse laser never charged Flywheel. With Ion cannon and Rail driver, Overdrive won all 100 fights with or without it, but average hull loss fell from 6.32 to 2.80. Heavy got no spare energy with those guns. Try manual allocation before judging balance. The trials exclude prices and deck fit.

Acceptance keeps the two modules and their current tuning. On seed 10552, take the third ship and first bonus. Buy Overdrive, sell the starting reactor, then buy Flywheel. Enter the middle battle. Watch the first Rail driver volley at eight seconds, then the orange core timer at fifteen. The screenshots use that opening without staging.

![Overdrive preview and both prices](../../design/pictures/t217-core.png)
![Both modules fitted with the Flywheel description](../../design/pictures/t217-installed.png)
![First volley grants two points before the enemy fires](../../design/pictures/t217-volley.png)
![The barrier stopped the shot and the core cost one hull](../../design/pictures/t217-end.png)

## Goal

Add the two approved later-tier power and defence modules.

## Requirements

- Overdrive core: a strong reactor that damages your own hull while it produces energy.
- Flywheel barrier: a shield charged by firing slow weapons. Build it on the reworked shield rules (T203).
- Follow each entry in `docs/content/` and the owner comment on it. Where a comment changes the entry, build the changed version and update the entry's text.
- Check the live code first. Don't add a `Rejected` or unreviewed entry.
- If an entry or comment needs a design choice it doesn't settle, ask the owner and carry on with the others.
- Mark what you add `In game`, keep reviews, ratings and comments, and run `npm run docs`.
- Art matches the procedural ships and stations.

## Done when

- Both can be bought, fitted and used in a fight, and `npm run sim` shows how they compare with other reactors and shields.
- Tests cover each new effect, and `npm test` and `npm run typecheck` pass.
- The review brief has in-game screenshots of the new content.

## Progress log

- 2026-12-29, `main`. Implementing the approved reactor production cost and slow-volley shield.
- 2026-12-29, `main`. Added both approved modules, two refits each, procedural sprites, production countdown, volley and decay readouts. Updated seeded campaign fixtures for the new shop pool. Ran docs, typecheck, build, 660 tests and full sim including 9,000 paired fights. Chrome seed 10552 bought and fitted both and won losing one hull. Bundle warning remains. No human balance or later-act playtest.
