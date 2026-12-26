---
id: D23
title: Check the choices I made for battles
epic: E3
kind: decision
status: done
depends_on: []
version: alpha
---

## Question

Battles are built. These needed an answer you hadn't given. Which should change?

1. A weapon never draws faster than its cooldown needs: an Ion cannon set to 1 a second draws 0.8.
2. A reactor takes a whole unit of fuel as it starts on it.
3. A battle starts paused, with weapons already powered. Speed is 1x or 2x.
4. A weapon given no energy keeps its charge.
5. Challenge ratings in [enemies](../../content/enemies.md): Scrap skiff 1, Static wisp and Cinder moth 2, Ore crawler 3, Corsair cutter 4, Lancer interceptor and Scrapper tender 5, Bastion picket 6, Wooden frigate 8, Pyre carrier 9.
6. When the reactor can't feed everything, weapons get their energy first and shields what is left.
7. A shield charges only while a point is missing, and only as many screens charge as points are missing, so no energy is wasted. Points from several screens are one total.
8. Upgrading a shield adds 1 to what it holds.
9. Thrusters' upkeep is paid first and in full, or not at all: with too little energy the jets are off, and come back when there is enough.
10. Energy is set in steps of 0.5, so Vector jets (0.3 upkeep) take 0.5 a second.
11. A battle starts with weapons powered first, then shields, then thrusters.
12. Upgrading Vector jets adds 5% evasion.
13. Burn first does damage 2 seconds after the shot. On the same step, burn is resolved before shots, the enemy's first, so a tie still goes to you.
14. Every battle picks one of the seven enemies at random, so a first battle can be a Bastion picket. The simulator has a starting ship beating all of them, except 3% of Rail driver fights against the Lancer.
15. Answered by D08: the port now sells the Plasma thrower, which burns, and the Spike driver, which pierces (T94).
16. Of a reward that doesn't fit in cargo, fuel is loaded first, then ammo, then trade goods.

## Suggested answer

A suggestion, not settled. Change it as you like.

Keep them for the playtest, and change what feels wrong after it.

## Decision

5. challenge ratings need to be scaled down since we have 3 acts, challenge rating 10 would basically be one of the final act 3 enemies
6. For now yes, but note that we should come up with a better algorithm for allocation when energy is scarce. For now assign to weapons first, and prioritize lower energy modules. In case of ties, go random unless you have a better suggestion
7. Each shield should have its own individual shield amount. When a ship with 2 shields up is damaged, the damage is taken from one of them at random, until we will have targeting (probably in beta).
8. Upgrade should significantly increase shield, I'm thinking a bonus of 50% more. Upgrades need to be viable if they cost 50 credits or more
10. Yes we should try to avoid giving consumption rates that are not at 0.5 intervals
12. Same as 8
14. battles should be predetermined based on a seed. We should allocate monsters based on their challenge rating. The first 2-3 fights should be challenge rating 1, then go up to 2, and by the end of act 1 you would be fighting 3's, or maybe combinations of 2s and 1s (we should implement fights with more than 2 ships for beta)
16. you pick what reward you want to add, and you can always jettison stuff to make room for a reward
