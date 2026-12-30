# Content catalogues

These files hold the game's content: what is in the game and what is proposed.

| File | Holds | Written by |
| --- | --- | --- |
| [ships.md](ships.md) | Seeded beta starting offers | `npm run docs` |
| [starting-modules.md](starting-modules.md) | Starting modules in the game | `npm run docs` |
| [upgrades.md](upgrades.md) | Names and stats at both ranks of every upgradeable stock module | `npm run docs` |
| [modules/](modules/README.md) | Proposed modules, one file per module type | Hand |
| [Ship mods](items.md) | Proposed ship mods and consumables | Hand |
| [Bonuses](bonuses.md) | Proposed post-fight choices (T246) | Hand |
| [trade-goods.md](trade-goods.md) | Trade goods in the game and their reviews | Hand |
| [events.md](events.md) | Proposed random events | Hand |
| [events-in-game.md](events-in-game.md) | Events in the game | `npm run docs` |
| [bosses.md](bosses.md) | Later station boss proposals (D55, T81) | Hand |
| [enemies.md](enemies.md) | Live enemy templates and reviews | Hand |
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
- **Rating** is the owner's optional quality score, saved as `- Rating: 4` for example. A missing score means unrated. Only the owner rates content. A rating never changes approval or removes a playable entry.
- **Owner comment** is for the owner's review. Leave `_none yet_` until the owner writes there.

A proposal can rely on a mechanic the game doesn't have yet, such as shields or burn damage. Each catalogue defines the mechanics its proposals assume, so the owner can accept or reject them.

T209 terminology. Weapons have rarities. Use “non-starter” for a weapon outside the starting pool. “Later” is not a weapon tier.
