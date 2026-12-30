---
id: T271
title: Rate content that is already in the game
epic: E7
kind: build
status: in_review
depends_on: []
version: beta
---

## Review brief

The progress page has a new [In game](http://localhost:5180/#/ingame) page. It lists all 215 things the game holds: modules, ship mods, consumables, station upgrades, enemies, bosses, events, bonuses and trade goods. You can rate, flag and comment on each one, then filter by kind or rating and sort lowest first.

- A thing that has an "In game" proposal shares its rating with that proposal, so the 50 ratings you had already given are there. The rest are saved in [in-game-ratings.md](../../content/in-game-ratings.md), which `npm run docs` never writes.
- A rating changes nothing in the game, and these cards have no Approve or Reject.
- Not listed: starting ships and hull shapes (generated from the seed, so there is no fixed list) and the rest-stop choices.
- If an agent later rewrites the proposal of something that is in the game, the card shows the new, unrated proposal. Your old rating stays with the previous version on that proposal.

Unverified: I rated in a throwaway copy of the project, so your files got no test ratings. Your own running tracker may need a reload to show the new page.

**Question.** Should starting hull shapes be ratable too? Suggested: not now. Add it if you find hulls you want removed.

![Rated 1–2, lowest first, after test ratings in the copy](../../design/pictures/t271-lowest.png)
![One kind: station upgrades](../../design/pictures/t271-kind.png)

## Goal

You can rate anything the game holds, to find weak content to remove as better content arrives.

## Requirements

- Owner request (2026-12-30): "add rating possibility on content items that already exist in the game, so I can use it to remove bad items as we create new better ones".
- Every piece of content in the game can be rated 1–5, flagged and commented from the progress page, including content that only appears in generated catalogues, such as starting modules, events and enemies.
- A rating stays when `npm run docs` regenerates the catalogues.
- You can filter and sort in-game content by rating, to find the weakest.
- A rating never removes or changes content by itself.
- Ratings already given stay attached to their entries.

## Done when

- Tracker tests cover saving a rating on each kind of in-game content and keeping it through regeneration.
- In the progress page, rate an entry of each kind, reload and filter by rating. Include screenshots. Leave no test ratings behind.
- Run `npm test` and `npm run typecheck`.

## Progress log
- 2026-12-30, `main`. claimed by the work-on-ready run; rating in-game content from the progress page.
- 2026-12-30, `main`. new In game page on the progress page (tools/tracker/shared/inGame.ts) lists all 215 things in the game; rating, flags and comments save to the thing's In game proposal or to docs/content/in-game-ratings.md, both outside what npm run docs writes. npm test 872 pass, typecheck and build clean. In a throwaway copy, muted headless Chrome rated one of each kind, reloaded, filtered to 1–2 and cleared again; the owner's files got no test ratings. Not listed: starting hulls and rest-stop choices.
