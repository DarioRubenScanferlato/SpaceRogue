# Upgrade modules

Batch 02 proposes 15 removable modules for the ship grid (P04, T137). Each takes space that could hold another gun, shield or cargo bay. Moving one changes which neighbours benefit. A paid upgrade stays with the original module even when you move it.

## Placement rules (T214, T215)

- Two modules are neighbours when their cells share an edge. Diagonals do not count. Touching the same module along several edges still counts once.
- Rotate in quarter turns. All exposed edges work, including those inside a corner. Each upgrade affects every eligible neighbour unless the entry specifies a limit. Packed modules have no effect.
- Different upgrades can combine. Two copies of the same upgrade cannot boost the same target twice. Check eligibility against the target's stats after paid upgrades and before adjacency bonuses. Upgrade modules cannot boost each other.
- Add flat changes before applying percentages. Round cooldowns to the nearest 0.1 second. A faster charge still needs the listed energy. Keep allocation controls in steps of 0.5 energy per second.
- While placing or rotating, outline affected neighbours and show each changed stat before and after placement. Highlight the extra bonus when a pair is complete. In combat, show each bonus and its source when inspecting the target.

## Layout examples

Each letter is one grid cell. Repeated letters in these examples belong to the same module. A dot is an empty cell.

- **Split feed.** In `AAUBB`, weapons A and B each touch the one-cell Punch die U. Both gain +1 damage on their first shot per volley. In `UAABB`, only A gets the bonus.
- **Inside corner.** In `RRU / RUU / SS.`, the Bridge rectifier U touches reactor R and shield S. R gains 2 starting energy once despite touching U along several edges. S gets its extra point only if assigned to R.
- **Combined bonuses.** In `DWW / .CC`, D is a Punch die and CC is a Long-cycle governor. A hypothetical two-cell weapon W with 5 damage, a 5-second cooldown and 10 energy per volley now deals 6 damage every 4 seconds at full power. Sustaining it takes 2.5 energy per second instead of 2.

## Weapons

### Punch die

- Status: In game
- Review: Approved
- Rating: 3
- Batch: 02
- Rarity: Common
- Cost: 18 credits
- Type: Upgrade module
- Tier: Later
- Shape: `#` (1 cell)
- Stats: Each adjacent weapon deals +1 direct damage on the first shot of each volley. A missed first shot spends the bonus.
- Trade-off: Spend a scarce central grid cell to improve several guns without adding energy demand. A second gun may give more damage on a roomy ship.

> **Owner comment:** _none yet_

### Long-cycle governor

- Status: In game
- Review: Approved
- Rating: 4
- Batch: 02
- Rarity: Uncommon
- Cost: 24 credits
- Type: Upgrade module
- Tier: Later
- Shape: `##` (2 cells)
- Archetype: Heavy hitter
- Stats: Adjacent weapons with a cooldown of at least 5 seconds charge 1 second faster. Other adjacent weapons start each fight 10% charged instead.
- Trade-off: Heavy guns need more power or ammo per second to sustain the shorter cycle. A slow reactor may only manage the first volley.

> **Owner comment:** _none yet_

### Thermal jacket

- Status: Proposed
- Batch: 02
- Rarity: Uncommon
- Cost: 23 credits
- Type: Upgrade module
- Tier: Later
- Shape: `## / #.` (3 cells)
- Archetype: Overheat
- Stats: Every hit from an adjacent weapon that reaches hull applies 1 extra Overheat. This also works on weapons without innate Overheat.
- Trade-off: Three grid cells buy a heat source without another energy draw. Shields still stop it.

> **Owner comment:** _none yet_

#### Before revision T293

> - Status: Proposed
> - Review: Rejected
> - Rating: 1
> - Batch: 02
> - Rarity: Uncommon
> - Cost: 23 credits
> - Type: Upgrade module
> - Tier: Later
> - Shape: `## / #.` (3 cells)
> - Archetype: Overheat
> - Stats: The first hit of each adjacent weapon's volley that reaches hull applies 1 extra Overheat. This also works on weapons without innate Overheat.
> - Trade-off: Three grid cells buy a heat source without another energy draw. A shield that catches the entire volley prevents the effect.
>
> > **Owner comment:** the restriction to the first shot is very weakening

### Salvage breech

- Status: In game
- Review: Approved
- Rating: 3
- Batch: 02
- Rarity: Uncommon
- Cost: 21 credits
- Type: Upgrade module
- Tier: Later
- Shape: `##` (2 cells)
- Archetype: Ammo
- Stats: Every 3rd shot of an adjacent ammo weapon doesn't require ammo. A multi-shot volley counts once. Each gun counts separately. Counters reset after combat.
- Trade-off: Each gun must fire twice before it can fire for free, even from an empty hold. A free volley does not advance Spare breech.

> **Owner comment:** Reword to be clearer "Every 3rd shot of an adjecent ammo weapon doesn't require ammo"

## Shields and movement

### Field spacer

- Status: In game
- Review: Approved
- Batch: 02
- Rarity: Common
- Cost: 20 credits
- Type: Upgrade module
- Tier: Later
- Shape: `#` (1 cell)
- Archetype: Bulwark
- Stats: Adjacent shields with positive capacity gain 2 maximum points. They start with their usual charge and fill the extra space through normal restoration.
- Trade-off: A compact alternative to another shield when grid space is tight. Filling it still costs energy and time, so it offers no extra opening protection.

> **Owner comment:** _none yet_

### Fast fuse

- Status: In game
- Review: Approved
- Batch: 02
- Rarity: Uncommon
- Cost: 22 credits
- Type: Upgrade module
- Tier: Later
- Shape: `##` (2 cells)
- Archetype: Bulwark
- Stats: When an adjacent rechargeable shield loses its last point, it immediately gains 50% of one point's recharge progress, capped at a full point. Once per shield per fight.
- Trade-off: Spend two cells to save energy just after a shield breaks. A large shield that never empties gets no benefit.

> **Owner comment:** _none yet_

### Vector vanes

- Status: In game
- Review: Approved
- Batch: 02
- Rarity: Common
- Cost: 19 credits
- Type: Upgrade module
- Tier: Later
- Shape: `##` (2 cells)
- Stats: Each active adjacent thruster grants 5 additional percentage points of evasion, up to 10 extra points per ship from Vector vanes. Respect the normal evasion cap.
- Trade-off: Concentrating thrusters makes better use of two cells but ties up energy or fuel that could sustain weapons.

> **Owner comment:** _none yet_

## Power and storage

### Copper braid

- Status: In game
- Review: Approved
- Rating: 3
- Batch: 02
- Rarity: Uncommon
- Cost: 25 credits
- Type: Upgrade module
- Tier: Later
- Shape: `##` (2 cells)
- Stats: Adjacent energy weapons need 1 less energy per volley. Adjacent energy shields need 0.5 less energy per restored point. Neither cost can fall below 0.5. Cooldowns stay unchanged.
- Trade-off: Spend grid space to free reactor output. A gun with a long cooldown saves less energy per second than a frequently recharging shield.

> **Owner comment:** _none yet_

### Surge inlet

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 02
- Rarity: Uncommon
- Cost: 20 credits
- Type: Upgrade module
- Tier: Later
- Shape: `#` (1 cell)
- Stats: Each adjacent energy weapon can draw 1 additional energy per second while its reactor has stored energy. The extra draw can recover lost charge time but cannot fire the weapon earlier than its normal cooldown permits.
- Trade-off: A small way to catch up after diverting power. Emptying the reserve can leave a shield without enough energy for the next hit.

> **Owner comment:** _none yet_

### Turbocharger

- Status: Proposed
- Batch: 02
- Rarity: Uncommon
- Cost: 28 credits
- Type: Upgrade module
- Tier: Later
- Shape: `###` (3 cells)
- Stats: Each adjacent reactor produces 1 more energy a second and burns fuel 25% faster.
- Trade-off: Three cells buy more power and spend more fuel.
- Formerly: Hot manifold

> **Owner comment:** _none yet_

#### Before revision T293

> - Status: Proposed
> - Review: Rejected
> - Rating: 1
> - Batch: 02
> - Rarity: Uncommon
> - Cost: 28 credits
> - Type: Upgrade module
> - Tier: Later
> - Shape: `###` (3 cells)
> - Stats: Each adjacent reactor produces 0.5 more energy per second. It burns a unit of fuel 2 seconds sooner while generating, with a minimum interval of 1 second.
> - Trade-off: A long strip of grid space and higher fuel consumption buy sustained power. Placing it between two reactors doubles both the benefit and the exposure to fuel shortages.
>
> > **Owner comment:** So convoluted. You should add an upgrade module called turbocharger that increases energy output for increased fuel consumption

### False floor

- Status: Proposed
- Batch: 02
- Rarity: Common
- Cost: 18 credits
- Type: Upgrade module
- Tier: Later
- Shape: `##` (2 cells)
- Stats: While it touches a cargo bay, your trade goods sell for 25% more. One per ship.
- Trade-off: Better trade profits for 2 cells a gun or shield could use.

> **Owner comment:** _none yet_

#### Before revision T293

> - Status: Proposed
> - Review: Rejected
> - Rating: 1
> - Batch: 02
> - Rarity: Common
> - Cost: 18 credits
> - Type: Upgrade module
> - Tier: Later
> - Shape: `##` (2 cells)
> - Stats: Each adjacent cargo bay gains 5 capacity of its existing kind. Removing the upgrade restores normal capacity. Resolve any overflow before leaving port.
> - Trade-off: Gives several small bays more room for supplies, but occupying their shared edge can prevent a larger reactor from fitting.
>
> > **Owner comment:** Not very convenient when you can just get another cargo hold

## Combined bonuses

### Bridge rectifier

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 02
- Rarity: Rare
- Cost: 30 credits
- Type: Upgrade module
- Tier: Later
- Shape: `.# / ##` (3 cells)
- Archetype: Bulwark
- Stats: Adjacent reactors start with 2 extra energy, up to their storage cap. Each adjacent energy shield assigned to one of those reactors also starts with 1 extra point, up to its capacity.
- Trade-off: Stronger opening cover costs a corner of the grid and restricts reactor assignments. A full shield wastes the extra point.

> **Owner comment:** _none yet_

### Recoil dynamo

- Status: Proposed
- Review: Rejected
- Rating: 1
- Batch: 02
- Rarity: Rare
- Cost: 27 credits
- Type: Upgrade module
- Tier: Later
- Shape: `##` (2 cells)
- Archetype: Ammo
- Stats: Adjacent ammo weapons gain +1 damage on the last shot of each volley. When one fires, each adjacent energy weapon also gains 0.5 charge energy, capped at its volley cost. Its cooldown still applies.
- Trade-off: Spend ammo to relieve energy demand. Crowding both gun types around two cells leaves less room for defence.

> **Owner comment:** _none yet_

### Slipstream coil

- Status: In game
- Review: Approved
- Rating: 2
- Batch: 02
- Rarity: Rare
- Cost: 26 credits
- Type: Upgrade module
- Tier: Later
- Shape: `## / .#` (3 cells)
- Stats: Adjacent powered thrusters use 0.5 less energy per second, down to 0.5. When the ship dodges with one of those thrusters active, adjacent rechargeable shields gain 25% of a point of progress. 1 second cooldown.
- Trade-off: Frees weapon power while the engines run, but investing three cells in a chance to restore shields is risky against infrequent heavy shots.

> **Owner comment:** Just say 1 second cooldown in the wording

### Siege cradle

- Status: In game
- Review: Approved
- Rating: 4
- Batch: 02
- Rarity: Rare
- Cost: 32 credits
- Type: Upgrade module
- Tier: Later
- Shape: `##` (2 cells)
- Archetype: Heavy hitter
- Stats: Adjacent weapons with at least a 5-second cooldown gain +2 damage on their first shot per volley. If an adjacent reactor powers that weapon, its volley also costs 2 less energy, down to 0.5. Ammo costs stay unchanged.
- Trade-off: The two-cell strip (D53) fits compact builds. To earn the energy discount, it must touch both the weapon and its assigned reactor.

> **Owner comment:** Why so large tho
