# Starting ships

<!-- Generated from src/content/docs.test.ts by `npm run docs`. Edit that file, not this one. -->

Each run seed generates three different offers. The seed fixes their names, appearance, decks, hull health and starting equipment; the same seed reproduces the same choices. [Run start](../design/run-start.md) explains the pick.

## Hull and space

The generator draws one compact, one medium and one spacious deck and shuffles their order. Their targets are 14–16, 17–20 and 21–24 cells respectively, and a deck can land one cell either side of its target within that range. Compact ships have more base hull health and spacious ships less; the hull shape also affects the result. Ship mods can adjust the final health.

## Deck layout

Starters wear grey, white, beige or dark grey primer and have a single engine; colour, wings and hardware come from station rewards. Cells are centred on the hull's axis, narrow where it narrows and stay between the engine and the cockpit, with room for future expansion. The generator retries hulls that cannot fit the starting equipment or leave enough expansion space. Some hulls have separate weapon-only wing bays; other decks may reserve empty edge cells for weapons or thrusters. The remaining cells accept any module that fits.

## Starting equipment

Each offer independently draws a reactor, weapon and cargo bay from the [starting modules](starting-modules.md), and fits them on its deck. Offers can share a module. Each also receives a different compatible ship mod if one fits alongside the starting fuel. The mod is chosen from the shop's pool; some combinations get extra hull to compensate for weaker starting synergy.
