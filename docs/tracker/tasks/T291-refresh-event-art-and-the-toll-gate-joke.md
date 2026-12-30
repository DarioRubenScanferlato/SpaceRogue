---
id: T291
title: Refresh event art and the toll gate joke
epic: E8
kind: build
status: in_review
depends_on: []
version: beta
---

## Review brief

**Do the jokes read at play size?** I recommend keeping the smaller gate and the numbered auction lots. The open sky contradicts the toll message. Only lot 2 rattles. Both pictures leave the space below them for the choices.

Accepting keeps the illustrations for the 32 approved events and the new toll line. The other scenes keep their main silhouettes and add smaller details, from a conductor facing the mines to the tear line on the asteroid. Some details are easier to spot on a second look. **Under fire** and **Moonlighting welder** still await content approval and received no new artwork.

These are 1280 × 720 Chrome captures. I staged each encounter at the first event of seed 58 so you can compare the same ship and sky. I tried the first choice at the gate, auction, asteroid and squall. I did not play every outcome.

![Toll gate before](../../design/pictures/t291-toll-gate-before.png)

![Toll gate after](../../design/pictures/t291-toll-gate-after.png)

![Auction pod before](../../design/pictures/t291-auction-pod-before.png)

![Auction pod after](../../design/pictures/t291-auction-pod-after.png)

![Ore-rich asteroid before](../../design/pictures/t291-ore-rich-asteroid-before.png)

![Ore-rich asteroid after](../../design/pictures/t291-ore-rich-asteroid-after.png)

![Mine choir before](../../design/pictures/t291-mine-choir-before.png)

![Mine choir after](../../design/pictures/t291-mine-choir-after.png)

## Goal

Give the illustrated beta events the sense of place and visual humour of the Toll gate and Auction pod examples from T286.

## Requirements

- Start with the two event studies on [T286](T286-write-art-style-rules-that-agents-follow.md). Use their approach for the other approved event pictures. Check the current content reviews before drawing or rewriting anything.
- Show where the action happens and include a detail that tells the joke. Match the station’s perspective, colours and scale. Keep text and choices legible.
- In the toll picture, leave an obvious route around the gate. The owner suggests “A toll gate floats in your path. Going around it seems impossible.” Pair the line with the picture and keep the event rules and outcomes intact.

## Done when

- In the browser, show the revised toll encounter with its line and clear space on either side, the auction and other refreshed scenes. Include before and after pictures at play size and list any events awaiting content approval.
- Check that the event choices still work. Regenerate the catalogue for any content edits. Run `npm test` and `npm run typecheck`.

## Progress log
- 2026-12-30, `development`. Port the two reviewed event studies, add staged story details to the remaining approved illustrations and check the new toll line in play.
- 2026-12-30, `development`. Moved the T286 gate and auction into play and refreshed the other 30 approved pictures. Kept all event rules and unapproved artwork unchanged. Chrome captured all 32 on staged seed 58. Rechecked four choices and results, including the 15-credit toll. npm run docs, typecheck and all 909 tests passed after correcting artwork margins. The catalogue had no diff. Other branches were not played. Next, judge the four play-size comparisons above.
