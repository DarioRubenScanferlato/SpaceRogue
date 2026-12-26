# Three ways out of each act

T135 follows P04 and the owner's request for exactly three endpoints. This is a proposal for beta. D46 covers the access rules. T157 implements the approved choice.

## The last fork

Reveal all three stations, their exact costs and challenge previews from the first map screen. Give a reason to plan a cargo or repair route several jumps before the finish. Keep the existing twelve jumps. Read this example from the bottom upward.

```text
12     Customs          Blockade          Relay
          ↑                ↑                ↑
          └──────┐    ┌────┴────┐    ┌──────┘
11           Market ──┘         └── Dry dock
                 ↑                  ↑
10            Wreck               Patrol
                  ↑                ↑
09                    Junction
```

The example has two choices from the junction, Wreck or Patrol. Each leads to its own service stop. Market connects to Customs and Blockade. Dry dock connects to Blockade and Relay. Every edge goes up one layer. Each final jump costs one fuel in this example.

| Station | Access | What the player can plan |
| --- | --- | --- |
| Customs | Surrender three ore and 20 credits | Buy ore cheaply, keep space for it and resist spending the last credits on an upgrade. |
| Blockade | Defeat the act boss | Spend funds on weapons, protection and ammunition. Preview the actual boss and challenge level. |
| Relay | Spend four extra fuel and take four hull damage to restart the station | Keep fuel in reserve and repair on the way. A ship with four hull cannot survive the start-up. |

## Guardrails

- Every penultimate node connects to Blockade at the same travel fuel cost as its other final edges. Give at least one reachable predecessor to each side station. Check graph reachability from the start for every seed, independently of affordability.
- Show held and required resources separately. Quote travel plus surcharge before commitment. A five-fuel Relay trip in the example needs all five, and the hull must stay positive. A disabled exit explains the shortfall. No deduction on refusal. Confirm before paying a non-combat cost.
- Choosing Blockade starts the normal boss encounter. A loss ends the run. Only a victory opens the gate. Preserve normal battle loot for this route alone. Customs consumes cargo and credits. Relay consumes fuel and hull. Neither non-combat exit pays battle loot.
- After any successful exit in Acts 1 and 2, retire the old map, keep the same ship and remaining resources, and enter the next reward port once (D42). Allow shopping before checking onward travel. After Act 3 show victory once. Double clicks and stale actions cannot apply an exit twice.

## Balance check

Replay the same seed with an ore buyer, a repair-heavy ship and a combat build. Track which exits are affordable at the last fork, hull on arrival, credits after the next shop and how often players skip every boss. If Relay is a routine shortcut, test raising its fuel demand first. If Customs is never attainable, check ore availability before lowering its toll.

## Owner's access rules (D46)

The owner is unsure about the Customs and Relay requirements: the player must learn what an ending needs before reaching the final node, and what happens if they can't meet it has to be clear. They like a weapons dealer who demands two weapon modules or fights. Final nodes sit further apart, so the player commits to an ending about halfway through the act. Each route still forks within itself. The graph fans out, so the map may need sideways scrolling.
