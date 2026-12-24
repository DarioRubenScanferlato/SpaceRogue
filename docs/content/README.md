# Content catalogues

These files hold the game's content: what is in the game and what is proposed.

| File | Holds | Written by |
| --- | --- | --- |
| [ships.md](ships.md) | Starting ships in the game | `npm run docs` |
| [starting-modules.md](starting-modules.md) | Starting modules in the game | `npm run docs` |
| [modules.md](modules.md) | Proposed modules of every type | Hand |
| [items.md](items.md) | Proposed items and consumables | Hand |
| [events.md](events.md) | Proposed random events | Hand |
| [enemies.md](enemies.md) | Proposed enemies | Hand |

All content is provisional until the owner accepts it. The space port sells some of the module and item proposals so they can be playtested. Where a number in a proposal and in `src/content/port.ts` differ, the game uses `port.ts`.

Generated files mirror `src/content/`, and `npm test` fails while they are out of date. To change a number in one, edit the content file and run `npm run docs`.

## Proposal format

Each proposal is a level-3 heading with the entry's name, then its fields, then a comment line for the owner:

```markdown
### Scatter cannon

- Status: Proposed
- Cost: 25 credits
- Trade-off: Fires 3 shots a volley, but each volley costs ammo and takes cargo space.
- (Fields for the entry's kind.)

> **Owner comment:** _none yet_
```

- **Status** is `Proposed`, `Accepted`, `Rejected` or `In game`. Once an entry is in game, its numbers move to `src/content/`, and a generated catalogue lists them.
- **Trade-off** names at least two resources the entry makes compete, as AGENTS.md requires.
- **Owner comment** is for the owner's review. Leave `_none yet_` until the owner writes there.

A proposal can rely on a mechanic the game doesn't have yet, such as shields or burn damage. Each catalogue defines the mechanics its proposals assume, so the owner can accept or reject them.
