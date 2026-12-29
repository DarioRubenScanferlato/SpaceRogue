---
id: T233
title: Guarantee recovery opportunities
epic: E1
kind: build
status: done
depends_on: [T230]
version: beta
---

## Review brief

**Keep these three rest windows for playtesting?** I recommend keeping them with the current 30% repair. Every branch offers free repair at jumps 3–5, 7–9 and 12–14. Paid shops also break up long stretches. No path went more than three encounters without either service, down from a worst case of 15.

Simulated wins rose from 719 to 1,021 in 3,000 starts. The maps average fewer battles and slightly fewer shops. Different encounters also change later seed draws. [See the measured trade-offs](../../design/recovery-study.md#recovery-on-every-route-t233). Acceptance keeps this spacing for T235. Human difficulty remains untested.

On seed 10, drag the chart downward to follow the lanes. Check whether each final stretch still feels risky. The last image follows two events and Explore at jump three.

![Seed 10, early rests and a shop](../../design/pictures/t233-early.png)
![Seed 10, rest stops on all three final lanes](../../design/pictures/t233-late.png)
![Seed 10, exploring at full hull](../../design/pictures/t233-explore.png)

## Goal

Make recovery accessible on every route, including after lane commitment. Test rest access around jumps four and eight and check the longer final stretch.

## Requirements

Use the beta rules and fixed seeds. Preserve the owner’s decisions and document any tuning assumptions.

## Done when

Verify all branches across seeds and measure the longest gap without repair access. Run `npm test` and `npm run typecheck`.

## Progress log

- 2026-12-29, `main`. Measuring every beta branch and checking where recovery can disappear.
- 2026-12-29, `main`. Added three free rest windows, bounded gaps through forks and retained elite bypasses. The new path test failed before the fix. Checked 10,000 seeds, reran 15,000 campaigns, refreshed seeded fixtures and ran npm run docs. Chrome seed 10 reached Explore after two events. Typecheck and 647 tests passed. Awaiting human balance review.
