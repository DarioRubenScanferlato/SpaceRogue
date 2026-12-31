---
id: T273
title: Put the approved factions into battles
epic: E7
kind: build
status: in_review
depends_on: [T272, D62]
version: beta
---

## Review brief

**The four factions are in the game.** Seven ordinary enemies now fly for one on the map, with the ship from your studies at the other ships' pixel size. The fight opens paused with the faction's name and its bonus in a sentence. A Sensor mast adds the faction under the node, with the sentence on hover. The bonuses have the numbers you approved.

**Your note on ships of the same class.** Every faction ship now takes its fittings from its own seed, so the ships of a split fleet differ: the Dominion by plume colour and medals, the Long Table by lid, forks and steam, Omnigrasp by cargo, Armrest by scrap plates, banners and armrests. The last two pictures show it. These differ in small ways from the study pictures you approved.

**Questions.**
1. Together they make runs harder: the simulated pilot wins 3.3% of runs instead of 4.8%, mostly from the Dominion and the Omnigrasp bill. Keep the numbers? Suggested: yes, and judge it by play. Removing either half of the Dominion's bonus barely changed the result.
2. The Omnigrasp bill comes to about 11 of its 14 credits in a typical fight, so it plays like a flat toll. Lower the cap to 8? Suggested: no, shields and dodging do bring it down.

**Choices made in the build.** The largest ships hang a little below the flight area rather than shrink. A bill is taken when the fight ends, won or escaped. Support ships, station guards, event fights and elites keep their own rules.

**Not checked.** A whole run played by hand, and other window sizes. The pictures use a staged ship and a chosen enemy.

Accepting means the factions look and play as you wanted.

![Armrest Liberation Front: a heavy ship and its momentum line](../../design/pictures/t273-armrest.png)

![Unflinching Dominion: a heavy ship with parade armour](../../design/pictures/t273-dominion.png)

![Omnigrasp Holdings: a heavy ship](../../design/pictures/t273-omnigrasp.png)

![The Long Table: a light ship](../../design/pictures/t273-table.png)

![The Dominion's armour off, below half hull](../../design/pictures/t273-armour-off.png)


![The result of a fight with an Omnigrasp bill](../../design/pictures/t273-bill.png)

![A split fleet of three Armrest ships, no two alike](../../design/pictures/t273-split.png)

![A split fleet of three Dominion ships](../../design/pictures/t273-split-dominion.png)

[The simulation study](../../design/faction-study.md) has every matched comparison. To try it, start a run and fight until a ship carries a faction's name.

## Goal

Fights belong to factions you can recognise and prepare for.

## Requirements

- Follow up on T272. Build only the factions approved in [factions.md](../../content/factions.md), with any changes from the owner's review and comments there and on T272.
- Settle from the T272 answers how factions relate to the five enemy families and where each one appears. Ask if either is still open.
- Each faction's bonus is shown before and during the fight, in a sentence.
- Ship art follows the approved studies at the game's pixel scale (T171).
- Simulate the bonuses against matched starts before settling numbers.

## Done when

- Tests cover each approved faction's bonus with fixed seeds, including what the player can do about it.
- A simulation report compares runs with and without the bonuses.
- Each faction is seen in a fight in the browser, with screenshots.
- Run `npm test` and `npm run typecheck`.

## Owner note

You must draw enemies procedurally, so in multi enemy fights I expect the ships of the same class to be slightly different

## Progress log

- 2026-12-31, `development`: started. D62 approved all four factions as written. The T272 answers settle the families (reskin) and where each appears (the eligible jumps in factions.md).
- 2026-12-31, `development`: built. Faction data in `src/content/factions.ts`, rules in `src/game/factions.ts` and `battle.ts`, ship art moved from the study into `src/scenes/art/factions.ts` (the study pictures are byte-identical). Factions also appear on the tracker's In game page. 16 fixed-seed tests in `src/game/factions.test.ts`; three simulator tests now use other winning seeds, since the old ones lose with the bonuses. `npm test` 933 pass, typecheck clean. `npm run sim -- --factions` report in docs/design/faction-study.md. Each faction played in muted headless Chrome: paused and running fights, split fleets, a bill on the result screen, the sensor readout and hover. Not checked: a full run by hand, other window sizes.
- 2026-12-31 `development`: reopened for your owner note: ships of the same class in a multi-ship fight should differ.
- 2026-12-31 `development`: faction ships now vary by seed. The choices that show most turn on the seed itself, so no two ships of a split fleet match. Rendered each class at three consecutive seeds, and staged split fleets in muted Chrome. `npm test` and `npm run typecheck` pass. Retook the card's pictures except the fight result.

