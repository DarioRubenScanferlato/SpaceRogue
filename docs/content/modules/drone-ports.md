# Drone ports

Proposed drone ports. [Modules](README.md) covers the fields and the mechanics these assume.

Drone ports have no starting module. Each port launches one drone, as described under "Drones" above. Launching uses drone units, and the drone needs energy upkeep while it works.

### Strike drone port

- Status: In game
- Review: Approved
- Rarity: Common
- Version: Beta
- Cost: 22 credits
- Trade-off: Extra damage on top of the weapons, paid in a drone unit at launch and energy upkeep.
- Type: Drone port
- Tier: Later
- Shape: `##` (2 cells)
- Stats: Drone deals 2 damage every 3 seconds (0.67 DPS). Launch 1 drone unit. Upkeep 1 energy a second.

> **Owner comment:** _none yet_

### Guard drone port

- Status: In game
- Review: Approved
- Rarity: Uncommon
- Version: Beta
- Cost: 28 credits
- Trade-off: Stops one enemy shot every few seconds, best against big hits and Overheat, for a drone unit, energy upkeep and 3 cells.
- Type: Drone port
- Tier: Later
- Shape: `## / #.` (3 cells)
- Stats: Every 8 seconds, the drone stops the next enemy shot, with its damage and Overheat. Against multicast it stops one shot of the volley. Launch 1 drone unit. Upkeep 1.5 energy a second.

> **Owner comment:** _none yet_

### Repair drone port

- Status: In game
- Review: Approved
- Rarity: Rare
- Version: Beta
- Cost: 36 credits
- Trade-off: Repairs hull in battle, but the upkeep is the highest of any drone and launching takes a drone unit. Expensive in credits.
- Type: Drone port
- Tier: Later
- Shape: `### / .#.` (4 cells)
- Stats: Drone restores 1 hull every 6 seconds, at most 5 a battle. Launch 1 drone unit. Upkeep 2 energy a second.

> **Owner comment:** _none yet_

### Ember drone port

- Status: In game
- Review: Approved
- Rarity: Uncommon
- Cost: 24 credits
- Trade-off: Steady Overheat damage that skips plating, but shields block it, and it costs a drone unit and energy upkeep.
- Type: Drone port
- Tier: Later
- Shape: `#. / ##` (3 cells)
- Stats: Every 5 seconds, the drone fires a 0-damage shot with Overheat 1 (0.2 DPS alone against bare hull). Launch 1 drone unit. Upkeep 1 energy a second.

> **Owner comment:** _none yet_

### Needle drone port

- Status: In game
- Review: Approved
- Rarity: Common
- Cost: 20 credits
- Trade-off: Small damage that goes through shields, for a drone unit at launch and energy upkeep.
- Type: Drone port
- Tier: Later
- Shape: `# / #` (2 cells)
- Stats: Drone deals 1 piercing damage every 2.5 seconds (0.4 DPS). Launch 1 drone unit. Upkeep 1 energy a second.

> **Owner comment:** _none yet_

### Swarm bay

- Status: Proposed
- Review: Rejected
- Rating: 1
- Rarity: Rare
- Cost: 24 credits
- Trade-off: No upkeep, but the launch costs the most drone units of any port, the many small hits are weak against plating, and it takes 4 cells.
- Type: Drone port
- Tier: Later
- Shape: `## / ##` (4 cells)
- Stats: Launches 3 drones. Each deals 1 damage every 6 seconds (0.5 DPS together). Launch 3 drone units, one a drone. No upkeep; the port must still be powered.

> **Owner comment:** _none yet_

### Shield tender port

- Status: In game
- Review: Approved
- Rating: 2
- Rarity: Uncommon
- Cost: 22 credits
- Trade-off: Restores shield points without the shield's own energy price, but needs a shield module installed, and costs upkeep and a drone unit.
- Type: Drone port
- Tier: Later
- Shape: `##` (2 cells)
- Stats: Drone restores 1 shield point every 6 seconds, on top of the shield's own restoring. Does nothing without a shield. Launch 1 drone unit. Upkeep 1.5 energy a second.

> **Owner comment:** _none yet_

### Salvage drone port

- Status: Proposed
- Rarity: Uncommon
- Cost: 24 credits
- Trade-off: Pays Scrap, but spends energy, a drone unit and cargo space.
- Type: Drone port
- Tier: Later
- Shape: `# / #` (2 cells)
- Stats: Launch 1 drone unit. Upkeep 1 energy a second. While the drone works, every 5 unshielded damage the enemy takes gives 1 Scrap, if it fits.

> **Owner comment:** _none yet_

#### Before revision T293

> - Status: Proposed
> - Review: Rejected
> - Rating: 1
> - Rarity: Uncommon
> - Cost: 24 credits
> - Trade-off: Pays credits and fuel after a win, but spends energy and a drone unit in battle without helping win it.
> - Type: Drone port
> - Tier: Later
> - Shape: `# / #` (2 cells)
> - Stats: No effect in battle. After a battle won in which the drone worked for at least 10 seconds, +5 credits and +3 fuel (fuel only if there is cargo space). Launch 1 drone unit. Upkeep 1 energy a second.
>
> > **Owner comment:** make it 1 scrap every 5 unshielded damage the enemy takes

### Decoy drone port

- Status: Proposed
- Rarity: Uncommon
- Cost: 20 credits
- Trade-off: Evasion and one sure miss each battle, paid in a drone unit at launch and energy upkeep.
- Type: Drone port
- Tier: Later
- Shape: `.# / ##` (3 cells)
- Stats: 15% evasion while the drone works. The first enemy shot of each battle misses. Launch 1 drone unit. Upkeep 1 energy a second.

> **Owner comment:** _none yet_

### Hunter drone port

- Status: Proposed
- Rarity: Uncommon
- Cost: 26 credits
- Trade-off: Weak early in a fight and strong once the enemy is hurt, for a drone unit, upkeep and 3 cells.
- Type: Drone port
- Tier: Later
- Shape: `###` (3 cells)
- Stats: Drone deals 1 damage every 3 seconds, 3 damage while the target's hull is below half (0.33 DPS, 1 DPS below half). Launch 1 drone unit. Upkeep 1 energy a second.

> **Owner comment:** _none yet_

## Build proposals

Written to combine with each other: see [archetypes](../../design/archetypes.md). The numbers are not simulated.

### Pin drone port

- Status: Proposed
- Rarity: Rare
- Cost: 26 credits
- Trade-off: Keeps the enemy Vulnerable without a weapon slot, for a drone unit, energy upkeep and 2 cells.
- Type: Drone port
- Tier: Later
- Shape: `##` (2 cells)
- Archetype: Expose
- Stats: Every 8 seconds, the drone fires a 1-damage shot that makes the enemy Vulnerable for 6 seconds. Launch 1 drone unit. Upkeep 1 energy a second.

> **Owner comment:** _none yet_
