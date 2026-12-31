# Shields

Proposed shields. [Modules](README.md) covers the fields and the mechanics these assume.

No starting ship includes a shield. Rechargeable screens start empty. Times below assume full power. See the [comparison](../../design/shield-study.md).

Each upgrade adds half the original shield points, rounded up. Emergency bubble gains points on activation. See the [upgrade table](../upgrades.md) for both levels (T103).

### Deflector screen

- Status: In game
- Review: Approved
- Rarity: Common
- Cost: 22 credits
- Trade-off: A basic shield. Two cells and one energy per second buy steady protection.
- Type: Shield
- Tier: Later
- Shape: `##` (2 cells)
- Stats: Cap 2 points. Restores 1 point every 3 seconds. 3 energy a point.

> **Owner comment:** _none yet_

### Heavy screen

- Status: In game
- Review: Approved
- Rarity: Common
- Cost: 32 credits
- Trade-off: A big shield pool for long fights, for 4 grid cells and many credits.
- Type: Shield
- Tier: Later
- Shape: `## / ##` (4 cells)
- Stats: Cap 5 points. Restores 1 point every 2 seconds. 2 energy a point.

> **Owner comment:** _none yet_

### Flicker screen

- Status: In game
- Review: Approved
- Rarity: Uncommon
- Cost: 28 credits
- Trade-off: Restores fast, so it blunts many small hits, but it holds only 2 points and its energy drain is high.
- Type: Shield
- Tier: Later
- Shape: `# / #` (2 cells)
- Stats: Cap 2 points. Restores 1 point every 1.5 seconds. 2.25 energy a point.

> **Owner comment:** _none yet_

### Mirror veil

- Status: In game
- Review: Approved
- Rarity: Rare
- Cost: 28 credits
- Trade-off: Hurts the attacker whenever it blocks a whole shot, but holds little and costs 3 grid cells.
- Type: Shield
- Tier: Later
- Shape: `###` (3 cells)
- Stats: Cap 2 points. Restores 1 point every 3 seconds. 3 energy a point. When it absorbs a whole shot, the attacker takes 1 hull damage that skips shields and plating.

> **Owner comment:** _none yet_

### Siphon screen

- Status: In game
- Review: Approved
- Rarity: Rare
- Cost: 26 credits
- Trade-off: Each point costs more energy to restore, but absorbed damage pays some energy back. It favours long, heavy fights and wastes energy in short ones.
- Type: Shield
- Tier: Later
- Shape: `## / .#` (3 cells)
- Stats: Cap 3 points. Restores 1 point every 3 seconds. 3 energy a point. Each point of damage it absorbs adds 1 stored energy.

> **Owner comment:** _none yet_

### Idle-charge screen

- Status: In game
- Review: Approved
- Rarity: Uncommon
- Cost: 24 credits
- Trade-off: Restores for free, but only while stored energy sits at the cap, which means holding back energy that weapons could spend.
- Type: Shield
- Tier: Later
- Shape: `#. / ##` (3 cells)
- Stats: Cap 3 points. Restores 1 point every 2 seconds, only while stored energy is at the cap. Costs no energy.

> **Owner comment:** _none yet_

### Fuel-fed barrier

- Status: In game
- Review: Approved
- Rarity: Uncommon
- Cost: 28 credits
- Trade-off: Uses fuel instead of energy, so it never starves the weapons, but every point restored brings the run closer to running dry.
- Type: Shield
- Tier: Later
- Shape: `## / #.` (3 cells)
- Stats: Cap 3 points. Restores 1 point every 4 seconds. 1 fuel per 2 points restored. Costs no energy.

> **Owner comment:** _none yet_

### Ablative shell

- Status: In game
- Review: Approved
- Rarity: Common
- Cost: 22 credits
- Trade-off: A free buffer each battle with no energy cost, but it never restores during a battle and takes 3 grid cells.
- Type: Shield
- Tier: Later
- Shape: `###` (3 cells)
- Stats: Cap 4 points. Full at the start of each battle. Never restores during a battle. Needs no power.

> **Owner comment:** _none yet_

### Hardened screen

- Status: In game
- Review: Approved
- Rarity: Uncommon
- Cost: 30 credits
- Trade-off: Counters piercing and breaker weapons, but costs twice the cells of a Deflector screen and more credits.
- Type: Shield
- Tier: Later
- Shape: `### / .#.` (4 cells)
- Stats: Cap 3 points. Restores 1 point every 3 seconds. 3 energy a point. Piercing shots don't skip it. Breaker shots deal normal damage to it.

> **Owner comment:** _none yet_

### Emergency bubble

- Status: In game
- Review: Approved
- Rarity: Uncommon
- Cost: 18 credits
- Trade-off: Cheap and small, but it acts once a battle, only after the hull is already half gone, and it grabs a lump of energy right when weapons need it.
- Type: Shield
- Tier: Later
- Shape: `##` (2 cells)
- Stats: Holds no points normally. Once per battle, when your hull first falls below half, it gains 5 shield points and pays 5 energy. If stored energy is short, it waits until it can pay. Never restores.

> **Owner comment:** _none yet_

## Build proposals

Written to combine with each other: see [archetypes](../../design/archetypes.md). See T203 for individual trials.

### Pip screen

- Status: In game
- Review: Approved
- Rarity: Common
- Cost: 14 credits
- Trade-off: A shield in one cell, but a single point that returns slowly and still costs energy.
- Type: Shield
- Tier: Later
- Shape: `#` (1 cell)
- Archetype: Small frame, Bulwark
- Stats: Cap 1 point. Restores 1 point every 4 seconds. 2 energy a point.

> **Owner comment:** _none yet_

### Bastion lattice

- Status: In game
- Review: Approved
- Rarity: Rare
- Cost: 26 credits
- Trade-off: Grows with every other shield aboard, so it rewards giving up cells and energy that weapons could use.
- Type: Shield
- Tier: Later
- Shape: `##` (2 cells)
- Archetype: Bulwark
- Stats: Cap 2 points, plus 1 for each other shield module installed. Restores 1 point every 3 seconds. 3 energy a point.

> **Owner comment:** _none yet_

### Damper screen

- Status: In game
- Review: Approved
- Rarity: Uncommon
- Version: Beta
- Cost: 28 credits
- Trade-off: Weakens whoever hits it, but holds little and costs 3 cells and energy.
- Type: Shield
- Tier: Later
- Shape: `## / #.` (3 cells)
- Archetype: Expose
- Stats: Cap 2 points. Restores 1 point every 3 seconds. 3 energy a point. When it absorbs damage, the attacker is Weak for 2 seconds (shortened draft per owner feedback).

> **Owner comment:** decrease weak effect duration

### Surge lattice

- Status: In game
- Review: Approved
- Rarity: Rare
- Version: Beta
- Cost: 30 credits
- Trade-off: Catch a volley that would land before a normal recharge. Leaving overclock on spends energy needed for weapons and eventually costs hull.
- Type: Shield
- Tier: Later
- Shape: `## / .#` (3 cells)
- Stats: Cap 3 points. Restores 1 point every 4 seconds for 2 energy. Its built-in overclock restores 1 point every 2 seconds for 4 energy. Every third point restored in overclock costs 1 hull. Switching back does not reset that count (T47).

> **Owner comment:** _none yet_

## Review batch 01

### Needle screen

- Status: Proposed
- Batch: 01
- Rarity: Uncommon
- Cost: 26 credits
- Trade-off: Stops heavy single shots, but rapid fire wastes it and it takes power from your weapons.
- Type: Shield
- Tier: Later
- Shape: `## / .#` (3 cells)
- Archetype: Bulwark
- Stats: Holds 2 charges. Each charge cuts one incoming hit to 1 damage. Restores 1 charge every 6 seconds for 9 energy.

> **Owner comment:** _none yet_

#### Before revision T293

> - Status: Proposed
> - Review: Rejected
> - Rating: 1
> - Prior rating: 2
> - Batch: 01
> - Rarity: Uncommon
> - Cost: 26 credits
> - Trade-off: A cheap enemy burst strips both charges before the heavy shot. Powering this alongside a regular shield costs space and weapon power.
> - Type: Shield
> - Tier: Later
> - Shape: `## / .#` (3 cells)
> - Archetype: Bulwark
> - Stats: Starts with 2 charges. After conventional shields, spend 1 charge to cap a remaining non-piercing shot at 1 damage before plating. Even a 1-damage shot spends a charge. Restore 1 every 6 seconds for 9 energy. No effect on Overheat.
>
> > **Owner comment:** very complicated

### Flywheel barrier

- Status: In game
- Review: Approved
- Batch: 01
- Rarity: Rare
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
- Rarity: Rare
- Cost: 22 credits
- Trade-off: A compact defence that rewards keeping a reserve. Spending that reserve to fire sooner might leave the hull exposed.
- Type: Shield
- Tier: Later
- Shape: `# / #` (2 cells)
- Archetype: Small frame
- Stats: Starts with 1 point and holds 3. Restores 1 every 2 seconds for 4 energy while its reactor has at least 4 stored. Below 4, recharge pauses and keeps progress.

> **Owner comment:** _none yet_

## Review batch 05

### Pocket screen

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 05
- Rarity: Uncommon
- Cost: 24 credits
- Trade-off: Wrap a reactor in three cells to save opening hull damage. That leaves fewer ways to fit a large weapon.
- Type: Shield
- Tier: Later
- Shape: `## / #.`
- Archetype: Bulwark
- Stats: Stores 3 shield. Restores 1 every 3 seconds for 4 energy. Starts with 2 if the missing corner contains an installed reactor cell.

> **Owner comment:** _none yet_

### Split horizon

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 05
- Rarity: Legendary
- Cost: 52 credits
- Trade-off: Two reactors and a constrained connection trade grid space and fuel for protection against extended heat damage.
- Type: Shield
- Tier: Later
- Shape: `##`
- Archetype: Bulwark
- Stats: Stores 5 shield. Restores 2 every 4 seconds for 6 energy. If its cells touch two distinct reactors along edges and it draws from the smaller capacity reactor, each cycle also cancels 1 Overheat. Equal capacities do not qualify.

> **Owner comment:** _none yet_

## Review batch 07

### Cold storage screen

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 07
- Rarity: Uncommon
- Cost: 21 credits
- Trade-off: Keeping the bay installed saves weapon power. Replacing it costs cargo and shield power together.
- Type: Shield
- Tier: Later
- Shape: `##` (2 cells)
- Stats: Holds 3 points. Starts empty. Restores 1 every 3 s for 3 energy, or for free while touching a cargo bay.

> **Owner comment:** _none yet_

### Cross guard

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 07
- Rarity: Unique
- Cost: 49 credits
- Trade-off: Two guns must give up adjacent cells. Spending energy on defence can now repair damage between volleys.
- Type: Shield
- Tier: Later
- Shape: `.#. / ###` (4 cells)
- Stats: Holds 5 points. Starts empty. Restores 1 every 2 s for 2 energy. Each point restored repairs 1 hull if the shield touches two weapons.

> **Owner comment:** _none yet_

## Review batch 09

### Breakwater

- Status: Proposed
- Batch: 09
- Rarity: Common
- Cost: 18 credits
- Trade-off: Save energy for an opening burst at the cost of protection in long fights.
- Type: Shield
- Tier: Later
- Shape: `##` (2 cells)
- Stats: Start with 4 points. Lose any remaining points after 8 seconds. No recharge.

> **Owner comment:** _none yet_

### Return spring

- Status: Proposed
- Batch: 09
- Rarity: Uncommon
- Cost: 26 credits
- Trade-off: Risk exposing hull to refill the reactor or invest power to keep cover.
- Type: Shield
- Tier: Later
- Shape: `##` (2 cells)
- Stats: Hold 3 points. Restore 1 every 4 seconds for 4 energy. Breaking the last point adds 3 stored energy, up to capacity.

> **Owner comment:** _none yet_

### Iron curtain

- Status: Proposed
- Batch: 09
- Rarity: Rare
- Cost: 38 credits
- Trade-off: Carry ammunition in place of fuel for protection without reactor draw.
- Type: Shield
- Tier: Later
- Shape: `###` (3 cells)
- Stats: Start with 8 points. Every shot stopped consumes 1 ammo. At zero ammo the shield drops. No recharge.

> **Owner comment:** _none yet_

## Review batch 10

### Bounce screen

- Status: Proposed
- Review: Approved
- Rating: 4
- Batch: 10
- Rarity: Uncommon
- Cost: 26 credits
- Trade-off: A smaller shield that bites back.
- Type: Shield
- Starter: No
- Shape: `##` (2 cells)
- Stats: 3 shield points. Each shot it stops deals 1 damage to the shooter.

> **Owner comment:** _none yet_

### Panic bulkhead

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 10
- Rarity: Common
- Cost: 18 credits
- Trade-off: No early cover for a large late shield.
- Type: Shield
- Starter: No
- Shape: `##` (2 cells)
- Stats: Offline until your hull falls below half, then raises 8 shield points at once, once a fight.

> **Owner comment:** _none yet_

### Mirror coating

- Status: Proposed
- Rarity: Rare
- Cost: 30 credits
- Trade-off: Throws damage back, but takes 3 cells and power your weapons could use.
- Type: Shield
- Starter: No
- Shape: `## / #.` (3 cells)
- Archetype: Bulwark
- Stats: Cap 3 points. Restores 1 point every 4 seconds. 3 energy a point. Half the damage it absorbs, rounded up, is dealt back to the attacker’s hull.

> **Owner comment:** _none yet_

#### Before revision T293

> - Status: Proposed
> - Review: Rejected
> - Rating: 1
> - Rarity: Rare
> - Cost: 26 credits
> - Trade-off: Full shields power your weapons, but the coating takes cargo space.
> - Kind: Ship mod
> - Archetype: Bulwark
> - Effect: While your shields are full, every weapon shot deals 1 more damage. -10 cargo space.
>
> > **Owner comment:** Mirror coating item should reflect some damage, and it should be a shield. This utility item should istead give 1 bonus when you have more than 3 shield
