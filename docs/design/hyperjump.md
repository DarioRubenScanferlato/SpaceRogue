# Three ways out of each act

D46 and D49 settle the T135 proposal for T157. Show all three destinations and their requirements from the first map screen. Commit to one route about halfway through the sixteen jumps. Keep branches within each route and space the stations apart.

| Destination | Terms | Fallback |
| --- | --- | --- |
| Blockade | Beat the act boss | Fight required |
| Weapons dealer | Hand over two spare weapons, installed or packed | Fight the dealer |
| Smugglers’ gate | Pay 40 credits | Fight the elite escort |

Show held resources and costs before commitment. A player who cannot pay can always fight. Losing ends the run. Confirm payment and charge it once. Keep the ship and remaining resources after success. After combat rewards or payment, restore half the missing hull rounded up for free when entering the reward port after Acts 1 and 2 (T231), or win after Act 3 (D42).

Check that every seed has a path from the start to each station. Replay comparable starts to see which routes players can afford and how often they can skip the boss.

## Beta implementation (T157)

At jump eight, choose the left, centre or right lane. Each branches again at jumps nine, eleven, thirteen and fifteen. The dealer currently flies a Wooden frigate and the smugglers field a Pyre carrier. Station fights grant passage. The dealer requires one installed weapon to remain after payment.

![The three destinations](pictures/t157-exits.png)

The next two screenshots use staged positions and two extra packed weapons to demonstrate commitment and payment.

![Choosing a lane](pictures/t157-junction.png)
![Confirming two packed guns](pictures/t157-dealer.png)

## Recovery on each route (T233)

Every path through a beta act visits a rest stop within each of jumps 3–5, 7–9 and 12–14. The first two ranges allow a jump either side of four and eight. The last leaves one to three encounters before the station. These are tuning choices. Recovery means the option to stop, assuming the player has fuel to travel. Exploration still forgoes repair (D02).

No route has more than three consecutive ordinary encounters without a shop or rest. A fork does not reset that count. At a merge the generator checks the longest stretch and the oldest rest among incoming paths. Shops count for spacing because T232 allows paid repair, but cannot satisfy a free rest guarantee. Prefer shops between the free stops to preserve trading opportunities. Keep the elite bypass, opening restrictions and ban on adjacent services (T129).

See the [route and campaign measurements](recovery-study.md#recovery-on-every-route-t233).
