# Shields

Proposed shields. [Modules](README.md) covers the fields and the mechanics these assume.

Shields have no starting module. All values assume the rules under "Shields" above. "Restores 1 point every 10 s" means every 10 seconds while powered and below the cap.

Each upgrade adds half the original shield points, rounded up. Emergency bubble gains points on activation. See the [upgrade table](../upgrades.md) for both levels (T103).

### Deflector screen

- Status: In game
- Review: Approved
- Cost: 22 credits
- Trade-off: A basic shield. It absorbs about 5 damage in a 30-second battle, for 2 grid cells and energy that weapons could use.
- Type: Shield
- Tier: Later
- Shape: `##` (2 cells)
- Stats: Cap 2 points. Restores 1 point every 10 seconds. 10 energy a point.

> **Owner comment:** _none yet_

### Heavy screen

- Status: In game
- Review: Approved
- Cost: 32 credits
- Trade-off: A big shield pool for long fights, for 4 grid cells and many credits.
- Type: Shield
- Tier: Later
- Shape: `## / ##` (4 cells)
- Stats: Cap 5 points. Restores 1 point every 10 seconds. 10 energy a point.

> **Owner comment:** _none yet_

### Flicker screen

- Status: In game
- Review: Approved
- Cost: 28 credits
- Trade-off: Restores fast, so it blunts many small hits, but it holds only 1 point and its energy drain is high.
- Type: Shield
- Tier: Later
- Shape: `# / #` (2 cells)
- Stats: Cap 1 point. Restores 1 point every 4 seconds. 6 energy a point (up to 1.5 energy a second).

> **Owner comment:** _none yet_

### Mirror veil

- Status: In game
- Review: Approved
- Cost: 28 credits
- Trade-off: Hurts the attacker whenever it blocks a whole shot, but holds little and costs 3 grid cells.
- Type: Shield
- Tier: Later
- Shape: `###` (3 cells)
- Stats: Cap 2 points. Restores 1 point every 10 seconds. 10 energy a point. When it absorbs a whole shot, the attacker takes 1 hull damage that skips shields and plating.

> **Owner comment:** _none yet_

### Siphon screen

- Status: In game
- Review: Approved
- Cost: 26 credits
- Trade-off: Each point costs more energy to restore, but absorbed damage pays some energy back. It favours long, heavy fights and wastes energy in short ones.
- Type: Shield
- Tier: Later
- Shape: `## / .#` (3 cells)
- Stats: Cap 3 points. Restores 1 point every 10 seconds. 10 energy a point. Each point of damage it absorbs adds 1 stored energy.

> **Owner comment:** _none yet_

### Idle-charge screen

- Status: In game
- Review: Approved
- Cost: 24 credits
- Trade-off: Restores for free, but only while stored energy sits at the cap, which means holding back energy that weapons could spend.
- Type: Shield
- Tier: Later
- Shape: `# / # / #` (3 cells)
- Stats: Cap 3 points. Restores 1 point every 5 seconds, only while stored energy is at the cap. Costs no energy.

> **Owner comment:** _none yet_

### Fuel-fed barrier

- Status: In game
- Review: Approved
- Cost: 24 credits
- Trade-off: Uses fuel instead of energy, so it never starves the weapons, but every point restored brings the run closer to running dry.
- Type: Shield
- Tier: Later
- Shape: `### / #..` (4 cells)
- Stats: Cap 3 points. Restores 1 point every 6 seconds. 1 fuel per 2 points restored. Costs no energy.

> **Owner comment:** _none yet_

### Ablative shell

- Status: In game
- Review: Approved
- Cost: 22 credits
- Trade-off: A free buffer each battle with no energy cost, but it never restores during a battle and takes 5 grid cells.
- Type: Shield
- Tier: Later
- Shape: `### / ##.` (5 cells)
- Stats: Cap 6 points. Full at the start of each battle. Never restores during a battle. Needs no power.

> **Owner comment:** _none yet_

### Hardened screen

- Status: In game
- Review: Approved
- Cost: 30 credits
- Trade-off: Counters piercing and breaker weapons, but holds no more than a Deflector screen and costs twice the cells and more credits.
- Type: Shield
- Tier: Later
- Shape: `### / .#.` (4 cells)
- Stats: Cap 3 points. Restores 1 point every 10 seconds. 10 energy a point. Piercing shots don't skip it. Breaker shots deal normal damage to it.

> **Owner comment:** _none yet_

### Emergency bubble

- Status: In game
- Review: Approved
- Cost: 18 credits
- Trade-off: Cheap and small, but it acts once a battle, only after the hull is already half gone, and it grabs a lump of energy right when weapons need it.
- Type: Shield
- Tier: Later
- Shape: `##` (2 cells)
- Stats: Holds no points normally. Once per battle, when your hull first falls below half, it gains 5 shield points and pays 5 energy. If stored energy is short, it waits until it can pay. Never restores.

> **Owner comment:** _none yet_

## Build proposals

Written to combine with each other: see [archetypes](../../design/archetypes.md). The numbers are not simulated.

### Pip screen

- Status: In game
- Review: Approved
- Cost: 14 credits
- Trade-off: A shield in one cell, but a single point that returns slowly and still costs energy.
- Type: Shield
- Tier: Later
- Shape: `#` (1 cell)
- Archetype: Small frame, Bulwark
- Stats: Cap 1 point. Restores 1 point every 12 seconds. 6 energy a point.

> **Owner comment:** _none yet_

### Bastion lattice

- Status: In game
- Review: Approved
- Cost: 28 credits
- Trade-off: Grows with every other shield aboard, so it rewards giving up cells and energy that weapons could use.
- Type: Shield
- Tier: Later
- Shape: `###` (3 cells)
- Archetype: Bulwark
- Stats: Cap 2 points, plus 1 for each other shield module installed. Restores 1 point every 10 seconds. 10 energy a point.

> **Owner comment:** _none yet_

### Damper screen

- Status: In game
- Review: Approved
- Version: Beta
- Cost: 28 credits
- Trade-off: Weakens whoever hits it, but holds little and costs 3 cells and energy.
- Type: Shield
- Tier: Later
- Shape: `## / #.` (3 cells)
- Archetype: Expose
- Stats: Cap 2 points. Restores 1 point every 10 seconds. 10 energy a point. When it absorbs damage, the attacker is Weak for 2 seconds (shortened draft per owner feedback).

> **Owner comment:** decrease weak effect duration

### Surge lattice

- Status: In game
- Review: Approved
- Version: Beta
- Cost: 30 credits
- Trade-off: Catch a volley that would land before a normal recharge. Leaving overclock on spends energy needed for weapons and eventually costs hull.
- Type: Shield
- Tier: Later
- Shape: `## / .#` (3 cells)
- Stats: Cap 3 points. Restores 1 point every 8 seconds for 4 energy. Its built-in overclock restores 1 point every 4 seconds for 8 energy. Every third point restored in overclock costs 1 hull. Switching back does not reset that count (T47).

> **Owner comment:** _none yet_

## Review batch 01

### Needle screen

- Status: Proposed
- Review: Rejected
- Rating: 2
- Batch: 01
- Cost: 26 credits
- Trade-off: A cheap enemy burst strips both charges before the heavy shot. Powering this alongside a regular shield costs space and weapon power.
- Type: Shield
- Tier: Later
- Shape: `## / .#` (3 cells)
- Archetype: Bulwark
- Stats: Starts with 2 charges. After conventional shields, spend 1 charge to cap a remaining non-piercing shot at 1 damage before plating. Even a 1-damage shot spends a charge. Restore 1 every 6 seconds for 9 energy. No effect on Overheat.

> **Owner comment:** very complicated

### Flywheel barrier

- Status: Proposed
- Review: Approved
- Batch: 01
- Cost: 24 credits
- Trade-off: Stagger heavy volleys to keep cover. Three cells buy no protection before the first shot, and powering only one gun leaves gaps.
- Type: Shield
- Tier: Later
- Shape: `###` (3 cells)
- Archetype: Heavy hitter
- Stats: Starts empty, holds 4 points. Each time a weapon with a base cooldown of at least 5 seconds fires, gain 2 points after the volley. Lose 1 point every 3 seconds from battle start. No direct energy draw.

> **Owner comment:** _none yet_

### Reserve curtain

- Status: Proposed
- Batch: 01
- Cost: 22 credits
- Trade-off: A compact defence that rewards keeping a reserve. Spending that reserve to fire sooner might leave the hull exposed.
- Type: Shield
- Tier: Later
- Shape: `# / #` (2 cells)
- Archetype: Small frame
- Stats: Starts with 1 point and holds 3. Restores 1 every 2 seconds for 4 energy while its reactor has at least 4 stored. Below 4, recharge pauses and keeps progress.

> **Owner comment:** _none yet_
