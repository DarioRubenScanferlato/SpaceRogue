---
id: T262
title: Add permanent perks to boss hull hardware
epic: E6
kind: build
status: in_review
depends_on: [D60, D61, T258]
version: beta
---

## Review brief

**What changed.** After Acts 1 and 2 you are offered three rewards, drawn from the three station modules and your six upgrades. An upgrade takes no deck space, grows a component on the hull and stays for the run. One you have is not offered again.

**Names are mine.** Trim fins (6% evasion), Long barrels (15% crit, double damage), Exhaust feed (Overheat from fuel), Salvage welder (repair from credits), Auxiliary coil (reactor), Reactive plating (shield when hit).

**Choices where your answers were silent.**
- Reactive plating holds at most 3 points, starts each fight at 0 and is used after shield modules. Piercing shots pass it.
- The Exhaust feed's Overheat goes through enemy shields, onto the ship your first gun is aimed at.
- Auxiliary coil goes to the first installed reactor. Its start energy stops at the reactor's cap.
- The three are drawn freely, so an offer can be all upgrades or all modules.

**Selling counts, as you asked.** Buying a good and selling it straight back costs about 4 credits for each hull repaired, a little more than paid repairs (3), so there is nothing to farm.

**Balance.** 3,000 matched starts per reward. Winning: skip 3.5%. One module 2.9–4.8%. One upgrade 3.7% (Salvage welder) to 6.0% (Reactive plating). Two modules 3.7–4.9%. Two upgrades 4.1–6.8%. Upgrades are somewhat stronger than modules; none is far out of line. The simulated pilot does not plan around any of them.

Not checked: touch and other window sizes, and the reward screen reached by playing a whole act (the captures start at the reward).

**Questions.**
1. Is Reactive plating too strong? It lifts Act 2 clears from 36% to 54%. Suggested: keep it, and lower the cap to 2 if it plays that way.
2. Should an offer always have at least one module and one upgrade? Suggested: no, keep the free draw unless offers feel flat.

![Reward offer and preview](../../design/pictures/t262-reward.png)
![All six on one ship, in the ship panel](../../design/pictures/t262-ship.png)
![A fight with a crit, evasion and plating](../../design/pictures/t262-fight.png)

## Goal

Combine the removable station modules with lasting perks on the hardware they grow (D59).

## Requirements

Build only the perks, costs and repeat rules approved in D60. They survive moving, packing and selling the module. Skipping a reward gives nothing, and the port's hull refit gives cells only unless D60 says otherwise. Show each perk and cost before the player confirms, and in the ship panel.

## Done when

Fixed-seed tests cover each perk, its cost, repeat picks and sale of the module. Campaign simulations compare the approved perks against today's rewards across all three pairs of picks. Check the reward preview and ship panel in the browser. Run npm test and npm run typecheck.

## Progress log

- 2026-12-30, `main`. D60 replaced the proposed perks with six of its own. How they are offered and four of their rules are open in D61, so this waits.
- 2026-12-30, `main`. D61 answered. Draw of three from station modules and six upgrades.
- 2026-12-30, `main`. Built: six upgrades drawn beside the station modules, hull component without cells, ship panel, crit and plating shown in fights, sim pilot and --perks report, catalogue and docs. Ran npm test (867 pass), npm run typecheck, npm run build, npm run sim -- --perks, and muted headless Chrome captures of the offer, preview, ship panel and a fight. One sim test seed changed (50 to 105) because the pilot's rewards changed. Claimed and the cost row opened late; the row starts when the work did. Waiting on review.
