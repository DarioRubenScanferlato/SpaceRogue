---
id: T231
title: Introduce act transition repairs
epic: E6
kind: build
status: done
depends_on: [T230]
version: beta
---

## Review brief

**Keep the free half repair for Acts 2 and 3?** I recommend testing it at this amount before adding more healing. It rounds up after combat rewards or payment at all three stations. The port displays the free amount before you pick or skip the reward. No repair after the final act.

The same 1,165 ships entered Act 2 with and without transition healing. Mean hull rose from 54.1% to 78.0%. Ships making jump nine rose from 1,020 to 1,067. Wins rose from 667 to 719 out of 3,000, compared with 178 before fight choices or repairs. [Full study, controls and 24 mod rankings](../../design/recovery-study.md).

Try the local boss shortcut, then claim the act reward. Watch the hull change once without spending credits. Human difficulty is untested. The simulator still lost over 60% of starts in Act 1 and won 86.3% of runs that reached Act 3.

![Local Blockade playtest. Act 1 ends at 7 of 29 hull.](../../design/pictures/t231-won.png)
![Act 2 opens with 11 free HP and 18 of 29 hull, still at 40 credits.](../../design/pictures/t231-arrival.png)
![After skipping the bonus, another 11 HP are available at the shop for 33 credits.](../../design/pictures/t231-shop.png)

## Goal

Restore some missing hull at each successful act transition. First test restoring half the missing hull for free.

## Requirements

Use the beta rules and fixed seeds. Preserve the owner’s decisions and document any tuning assumptions.

## Done when

Compare survival and arrival hull with the baseline. Verify every exit, full hull and rounding. Run `npm test` and `npm run typecheck`.

## Progress log

- 2026-12-29, `main`. Started implementation.
- 2026-12-29, `main`. Added one-time half repair and port readout. Verified combat and paid exits, rounding, full hull, no final repair and Chrome reward-to-shop flow. Typecheck, strict sim check, production build and 640 tests passed. Existing bundle warning remains. Compared four matched 3,000-start groups and reran all 78,000 attempts in batches. Checked seven tables in tracker. Human balance awaits playtest.
