# Content catalogues

These files hold the game's content: what is in the game and what is proposed.

| File | Holds | Written by |
| --- | --- | --- |
| [ships.md](ships.md) | Seeded beta starting offers | `npm run docs` |
| [starting-modules.md](starting-modules.md) | Starting modules in the game | `npm run docs` |
| [upgrades.md](upgrades.md) | Names and stats at both ranks of every upgradeable stock module | `npm run docs` |
| [ship-upgrades.md](ship-upgrades.md) | Station upgrades in the game | `npm run docs` |
| [ship-parts.md](ship-parts.md) | Proposed ship parts and the events that give them (T304) | Hand |
| [modules/](modules/README.md) | Proposed modules, one file per module type | Hand |
| [Ship mods](items.md) | Proposed ship mods and consumables | Hand |
| [Bonuses](bonuses.md) | Starting bonuses, fight rewards and act rewards (T246) | Hand |
| [trade-goods.md](trade-goods.md) | Trade goods in the game and their reviews | Hand |
| [in-game-ratings.md](in-game-ratings.md) | Your ratings of things in the game that have no proposal (T271) | The tracker |
| [events.md](events.md) | Proposed random events | Hand |
| [events-in-game.md](events-in-game.md) | Events in the game | `npm run docs` |
| [bosses.md](bosses.md) | Later station boss proposals (D55, T81) | Hand |
| [enemies.md](enemies.md) | Live enemy templates and reviews | Hand |
| [factions.md](factions.md) | Enemy faction proposals, with fleet studies (T272) | Hand |
| [enemies-in-game.md](enemies-in-game.md) | Enemies in the game | `npm run docs` |

All content is provisional until the owner accepts it. The space port sells some of the module and ship mod proposals so they can be playtested. Where a number in a proposal and in `src/content/port.ts` differ, the game uses `port.ts`.

Generated files mirror `src/content/`, and `npm test` fails while they are out of date. To change a number in one, edit the content file and run `npm run docs`.

## Proposal format

When a proposal changes design, submit the revision for fresh review (T156). Keep previous verdicts, ratings and comments with the version the owner judged. Leave the revision unreviewed and unrated.

Give every ship mod, consumable and module proposal a [rarity](../design/rarity.md), including earlier batches (T156). Use Common, Uncommon, Rare, Legendary or Unique. A rarity is independent of the owner’s approval and quality rating.

Each proposal is a level-3 heading with the entry's name, then its fields, then a comment line for the owner:

```markdown
### Scatter cannon

- Status: Proposed
- Review: Approved
- Rarity: Common
- Cost: 25 credits
- Trade-off: Fires 3 shots a volley, but each volley costs ammo and takes cargo space.
- (Fields for the entry's kind.)

> **Owner comment:** _none yet_
```

- **Status** says whether the game has the entry: `Proposed` or `In game`. Once an entry is in game, its numbers move to `src/content/`, and a generated catalogue lists them.
- **Review** is the owner's verdict: `Approved` or `Rejected`. An entry without the line hasn't been reviewed. Only the owner sets it, on the wiki page of the [tracker](../tracker/README.md) or by hand. It is separate from Status, so an entry can be in game and still unreviewed.
- **Trade-off** names at least two resources the entry makes compete, as AGENTS.md requires.
- **Rating** is the owner's optional quality score, saved as `- Rating: 4` for example. A missing score means unrated. Rejecting an entry sets its score to 1. The tracker keeps an earlier score in `Prior rating` for undo. A rating never changes approval or removes a playable entry.
- **Flags** are optional. Use a comma-separated list such as `- Flags: Overpowered, Interesting but rework`. A flag does not set a verdict.
- **Owner comment** is for the owner's review. Leave `_none yet_` until the owner writes there.

A proposal can rely on a mechanic the game doesn't have yet, such as shields or burn damage. Each catalogue defines the mechanics its proposals assume, so the owner can accept or reject them.

T209 terminology. Weapons have rarities. Use “non-starter” for a weapon outside the starting pool. “Later” is not a weapon tier.

## Rating what is in the game

The [In game page](http://localhost:5180/#/ingame) lists everything the game holds, read from `src/content/`, including things that only appear in generated catalogues (T271). Rate, flag or comment on any of them, then filter or sort by rating to find the weakest. A thing with an "In game" proposal keeps its rating on that proposal; the rest are kept in [in-game-ratings.md](in-game-ratings.md). A rating never changes or removes content: removing something takes an explicit instruction.

## Revising content

During a task, check the current feedback on entries in scope against the last pass and the task log (T261). Read rating changes alongside flags and comments. Follow specific comments first. For **Uninteresting**, change the choice or payoff. For **Overpowered** or **Underpowered**, adjust the benefit, cost or timing. For **Interesting but rework**, keep the hook and fix the weak part. A verdict alone, including the automatic 1, does not request another draft.

When feedback calls for a change, make it in the same pass. Reissue the text proposal even if the previous version was approved or rejected. Leave playable content and art alone until the revision is confirmed. If a design choice needs the owner, put it in My queue.

1. Recheck the live entry. Use `reviseEntry(markdown, name, revisedBody, taskId)` in [wiki.ts](../../tools/tracker/shared/wiki.ts) with the edited `entry.body`, keeping its batch. The helper archives the old fields, verdict, rating, flags and comment as a quote under `#### Before revision T…`. It returns the updated catalogue text. Save only if the source is unchanged.
2. Verify that only the new proposal appears in [Revised](http://localhost:5180/#/approvals/revised), with no active verdict, rating, flags or comment. Treat quoted history as already handled.
3. Record what changed and link the queue in the relevant task. Keep proposal reviews separate from implementation and task acceptance. Recheck for new feedback before closing.
