# Map travel

## Sub-features

A seeded map, fuel cost per connection, out of fuel ends the run, reaching the boss ends the run.

## How to get to it (user POV)

Leave the space port.

## Driving it with drive.mjs

`run().map[currentNodeId].connections` lists where you can go. `travel(nodeId)` clicks the node. Shops and rest stops open their own screen, so `leave()` before travelling on. At the boss the map says "You reached the boss."

## Gotchas

- Event and boss nodes do nothing yet. A battle node opens a battle: see [battle.md](battle.md).
- `travel` throws when there isn't enough fuel. The starting 40 is enough for any path.
