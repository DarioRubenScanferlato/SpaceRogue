# Enemies in the game

<!-- Generated from src/content/enemies.ts by `npm run docs`. Edit that file, not this one. -->

Battle nodes draw from enemies of the appropriate rating. The final node always holds the Dreadnought. [Enemies](enemies.md) holds the proposals and your reviews.

## Scrap skiff

- Challenge rating: 1 of 10
- Hull: 16
- Shields: none
- Rewards: 8 credits, 3 fuel

| Weapon | Damage | Shots | Cooldown | Also |
| --- | --- | --- | --- | --- |
| Rivet gun | 2 | 1 | 8 s | none |

## Static wisp

- Challenge rating: 1 of 10
- Hull: 12
- Shields: 2 points, restores 1 every 10 s
- Behaviour: Paired pulses. Each hull hit drains 3 stored energy per reactor.
- Rewards: 6 credits, 4 ammo

| Weapon | Damage | Shots | Cooldown | Also |
| --- | --- | --- | --- | --- |
| Arc emitter | 1 | 1 | 4 s | none |

## Cinder moth

- Challenge rating: 1 of 10
- Hull: 14
- Shields: none
- Rewards: 7 credits, 3 fuel

| Weapon | Damage | Shots | Cooldown | Also |
| --- | --- | --- | --- | --- |
| Ember spitter | 1 | 1 | 9 s | overheat 2 |

## Ore crawler

- Challenge rating: 1 of 10
- Hull: 16
- Shields: none
- Plating: 1
- Behaviour: Its core opens for 3s after the mining laser fires.
- Rewards: 6 credits, 6 ore

| Weapon | Damage | Shots | Cooldown | Also |
| --- | --- | --- | --- | --- |
| Mining laser | 3 | 1 | 10 s | none |

## Corsair cutter

- Challenge rating: 2 of 10
- Hull: 24
- Shields: 3 points, restores 1 every 8 s
- Behaviour: Below half hull the autoguns speed up. Finish it quickly.
- Rewards: 14 credits, 6 ammo

| Weapon | Damage | Shots | Cooldown | Also |
| --- | --- | --- | --- | --- |
| Twin autogun | 1 | 2 | 6 s | none |

## Lancer interceptor

- Challenge rating: 2 of 10
- Hull: 18
- Shields: none
- Evasion: 20%
- Behaviour: Piercing shot. Power thrusters before impact to evade.
- Rewards: 12 credits, 4 fuel

| Weapon | Damage | Shots | Cooldown | Also |
| --- | --- | --- | --- | --- |
| Needle lance | 4 | 1 | 9 s | piercing |

## Bastion picket

- Challenge rating: 2 of 10
- Hull: 16
- Shields: 6 points, restores 1 every 5 s
- Behaviour: Firing drops the shield and exposes the core for 3s.
- Rewards: 15 credits, 3 fuel

| Weapon | Damage | Shots | Cooldown | Also |
| --- | --- | --- | --- | --- |
| Pulse emitter | 4 | 1 | 8 s | none |

## Wooden frigate

- Challenge rating: 3 of 10
- Hull: 36
- Shields: none
- Behaviour: Made of wood: overheat does double. Below half hull the crew panics and the catapult speeds up.
- Rewards: 25 credits, 6 fuel, one of 2 module(s), or nothing

| Weapon | Damage | Shots | Cooldown | Also |
| --- | --- | --- | --- | --- |
| Ballista | 5 | 1 | 8 s | none |
| Splinter catapult | 1 | 3 | 6 s | none |

## Pyre carrier

- Challenge rating: 3 of 10
- Hull: 30
- Shields: 3 points, restores 1 every 8 s
- Behaviour: Below half hull it fires two firebombs at once.
- Rewards: 22 credits, 8 ammo, one of 1 item(s), or nothing

| Weapon | Damage | Shots | Cooldown | Also |
| --- | --- | --- | --- | --- |
| Firebomb launcher | 1 | 1 | 10 s | overheat 2 |

## Dreadnought

- Challenge rating: 3 of 10
- Hull: 44
- Shields: 5 points, restores 1 every 4 s
- Behaviour: Armoured fortress • Artillery drops the shield for 3s. Overdrive at half hull.
- At half hull: Emergency overdrive • No shields. Each shot heats both ships and exposes the core.
- Rewards: 0 credits

| Weapon | Damage | Shots | Cooldown | Also |
| --- | --- | --- | --- | --- |
| Siege battery | 6 | 1 | 9 s | none |
| Thermal lance | 2 | 1 | 5 s | overheat 2 |
