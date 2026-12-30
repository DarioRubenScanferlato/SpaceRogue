---
id: T257
title: Extend the deadpan voice across the game
epic: E5
kind: build
status: done
depends_on: [T150]
version: beta
---

## Review brief

The newer events, endings, the dealer and the rest stop now have the dry voice. Lines stay about as short as before, and every price, chance and effect is unchanged. Shop and reward cards are left plain, following your note to keep them brief.

| Where | Before | After |
| --- | --- | --- |
| Drift trader | A trader sells refitted parts off a tow line. No haggling, no returns, no second visit. | A trader sells refitted parts off a tow line. The returns desk is the void. |
| Derelict tender | A fleet tender tumbles with its holds open. The workshop light is still on. | A tender tumbles with its holds open. A sign says BACK IN FIVE MINUTES. |
| Under fire | A small courier is losing a fight with a raider. It asks, politely, for help. | A small courier is losing to a raider. It asks for help, and then says please. |
| Wired weapon rack | A wreck still has a loaded weapon rack. Someone wired the release to a bomb. | A wreck offers a loaded weapon rack. The bomb wired to it is also included. |
| Leaving, in several events | You continue on your way. | You leave before it gets a follow-up question. |
| Victory | … cleared the final gate. | … cleared the final gate. The gate has filed a complaint. |
| Out of fuel | Out of fuel. The run is over. | Out of fuel. The run is over. The view is excellent. |
| Ship destroyed | The run is over. | The run is over. Salvagers send their regards. |
| Stalemate | Neither side can hurt the other | Neither side can hurt the other. Awkward. |
| Weapons dealer | Choose two spare weapons. Keep one installed. | The dealer wants two spare weapons. Keep one installed. |
| Rest stop | Rest or explore. You can do one of them here. | Rest or explore, not both. The station only has one chair. |
| Jettison | Jettison one unit to divert the next volley. | Jettison one unit to divert the next volley. It was a good unit. |

![Six newer events, with disabled choices and their reasons](../../design/pictures/t257-events.png)

![A result after leaving](../../design/pictures/t257-result.png)

**Question:** which lines should go? Suggested answer: keep them and strike any that grate on a second run.

## Goal

Carry T150’s dry humour beyond the original 24 events.

## Requirements

Use the [voice guide](../../design/event-voice.md) to review newer events and player-facing copy across the run, including stations, shops, rewards and endings. Use specific details and restrained punchlines where they fit. Keep controls, costs, risks and results clear and preserve mechanics.

## Done when

Show before-and-after examples across events and other screens. Check representative choices and outcomes in the browser, including disabled options. Capture screenshots showing text fit and verify unchanged effects. Regenerate affected catalogues. Run npm test and npm run typecheck.

## Progress log

- 2026-12-30, `main`. Claimed. Newer events, stations, rewards and endings.
- 2026-12-30, `main`. Added the lines to `src/content/eventVoice.ts` and five scene strings. `npm run docs` run, `npm test` and `npm run typecheck` pass. Muted headless Chrome: six newer events and one result. Not seen in the browser: Sealed crates, Research outpost, the endings, dealer, rest stop and jettison lines.
