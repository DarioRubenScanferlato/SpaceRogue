import type { EventChoice, EventEffect, GameEvent } from "../game/event";
import type { NonEmpty } from "../game/run";
import type { TradeGood } from "../game/ship";
import { dataCore, ore, scrap } from "./tradeGoods";

type Cost = Pick<EventChoice, "fuelCost" | "ammoCost" | "creditCost" | "cargoRequired">;
const damage = (hull: number): EventEffect => ({ kind: "damage", hull });
const repair = (hull: number): EventEffect => ({ kind: "repair", hull });
const fuel = (amount: number): EventEffect => ({ kind: "fuel", amount });
const credits = (amount: number): EventEffect => ({ kind: "credits", amount });
const cargo = (good: TradeGood, units: number): EventEffect => ({ kind: "goods", good, units });
const fight = (enemyId: string): EventEffect => ({ kind: "battle", enemyId });
const charged: EventEffect = { kind: "charged" };

function deal(label: string, text: string, cost: Cost, ...effects: EventEffect[]): EventChoice {
  return { label, ...cost, outcomes: [{ weight: 1, text, effects }] };
}

function risk(label: string, cost: Cost, odds: number, success: string, reward: EventEffect[], failure: string, penalty: EventEffect[]): EventChoice {
  return { label, ...cost, outcomes: [
    { weight: odds, text: success, effects: reward },
    { weight: 100 - odds, text: failure, effects: penalty },
  ] };
}

function encounter(id: string, name: string, situation: string, a: EventChoice, b: EventChoice,
  third = deal("Leave", "You continue on your way.", {})): GameEvent {
  return { id, name, situation, choices: [a, b, third] };
}

const passenger = (advance: number, payout: number, mod: boolean): EventEffect => ({ kind: "passenger", space: 6, advance, payout, mod });

/** Approved in T131: encounters that last past the choice. Numbers are first drafts. */
export const lastingEvents: GameEvent[] = [
  encounter("passenger", "Passenger",
    "A courier asks for passage to a stop on your chart. They have brought their own chair.",
    deal("Take them", "They settle in among the crates.", { cargoRequired: 6 }, passenger(0, 30, true)),
    deal("Ask up front", "They count it out twice.", { cargoRequired: 6 }, passenger(10, 10, false)),
    deal("Refuse", "The courier waves at the next ship.", {})),
  encounter("drift-trader", "Drift trader",
    "A trader sells refitted parts off a tow line. No haggling, no returns, no second visit.",
    deal("Buy the module", "Sold, warm from the last owner.", {}, { kind: "trade", stock: "module" }),
    deal("Buy the bundle", "Two for the price of two.", {}, { kind: "trade", stock: "bundle" })),
  encounter("derelict-tender", "Derelict tender",
    "A fleet tender tumbles with its holds open. The workshop light is still on.",
    risk("Cut out a module", {}, 75, "It comes free in one piece.", [{ kind: "cutModule" }],
      "It comes free, and so does the bulkhead.", [{ kind: "cutModule" }, damage(4)]),
    deal("Use the workshop", "The bench still works.", {}, { kind: "refit", good: scrap, units: 4 }),
    risk("Strip the cabins", { cargoRequired: 1 }, 70, "Under a bunk, something useful.", [{ kind: "cabins", guarded: false }],
      "Somebody still lives here.", [{ kind: "cabins", guarded: true }])),
];

/** T201, awaiting the owner's review. It has no picture of its own until the entry is approved. */
export const escortEvent: GameEvent = {
  id: "under-fire",
  name: "Under fire",
  situation: "A small courier is losing a fight with a raider. It asks, politely, for help.",
  choices: [
    deal("Help them", "You swing in beside them.", {}, { kind: "rescue" }),
    deal("Leave them", "Their channel goes quiet behind you.", {}),
  ],
};

export const recutEvent: GameEvent = {
  id: "recut-hull",
  name: "Recut hull",
  situation: "A hull tailor looks your ship up and down, and says the cut is all wrong.",
  choices: [
    deal("Pay 20 credits", "The tailor takes a chalk line to your deck.", { creditCost: 20 }, { kind: "recut", cells: 3 }),
    deal("Leave it", "The tailor sighs at your retreating stern.", {}),
  ],
};

/** T285, awaiting the owner's review. It has no picture of its own until the entry is approved. */
export const upgradeEvent: GameEvent = {
  id: "moonlighting-welder",
  name: "Moonlighting welder",
  situation: "A welder has one upgrade left on her tug. Part of the last ship is still attached to it.",
  choices: [
    deal("Pay 45 credits", "She counts them twice, then welds with the visor up.", { creditCost: 45 }, { kind: "perk" }),
    risk("Hold the torch", {}, 50, "The seam holds. She asks if you’ve done this before. You have not.", [{ kind: "perk" }],
      "The torch finds a fuel line. She keeps the part and you keep the hole.", [damage(6)]),
    deal("Move along", "She covers the part with a tarp shaped exactly like it.", {}),
  ],
};

export const events: NonEmpty<GameEvent> = [
  {
    id: "silent-freighter",
    name: "Silent freighter",
    situation: "A freighter drifts with its lights off and doesn't answer hails.",
    choices: [
      {
        label: "Board it",
        detail: "60%: 12 credits and 5 fuel. 40%: a trap, and a fight with a Scrap skiff.",
        outcomes: [
          { weight: 60, text: "The holds are yours.", effects: [{ kind: "credits", amount: 12 }, { kind: "fuel", amount: 5 }] },
          { weight: 40, text: "It's a trap: a Scrap skiff was waiting.", effects: [{ kind: "battle", enemyId: "scrap-skiff" }] },
        ],
      },
      {
        label: "Strip the hull from outside",
        detail: "Costs 2 fuel. 8 credits.",
        fuelCost: 2,
        outcomes: [{ weight: 1, text: "You cut away what you can sell.", effects: [{ kind: "credits", amount: 8 }] }],
      },
      { label: "Leave", detail: "Nothing happens.", outcomes: [{ weight: 1, text: "You leave it drifting.", effects: [] }] },
    ],
  },
  {
    id: "ion-squall",
    name: "Ion squall",
    situation: "An ion storm lies across the route to the next node.",
    choices: [
      {
        label: "Fly through",
        detail: "40%: lose 4 hull. 30%: your next battle starts with full energy. 30%: nothing.",
        outcomes: [
          { weight: 40, text: "The storm batters the ship.", effects: [{ kind: "damage", hull: 4 }] },
          { weight: 30, text: "The reactor soaks up the charge.", effects: [{ kind: "charged" }] },
          { weight: 30, text: "You come out the other side.", effects: [] },
        ],
      },
      {
        label: "Go around",
        detail: "Costs 4 fuel.",
        fuelCost: 4,
        outcomes: [{ weight: 1, text: "You take the long way.", effects: [] }],
      },
    ],
  },
  {
    id: "fuel-peddler",
    name: "Fuel peddler",
    situation: "A tanker pilot sells fuel cheap and asks no questions.",
    choices: [
      {
        label: "Buy",
        detail: "Up to 15 fuel at 1 credit for 2, as much as you can carry and pay for.",
        outcomes: [{ weight: 1, text: "The pilot fills your tanks.", effects: [{ kind: "buyFuel", upTo: 15, unitsPerCredit: 2 }] }],
      },
      {
        label: "Haggle",
        detail: "50%: up to 15 fuel at 1 credit for 3. 50%: the pilot leaves.",
        outcomes: [
          { weight: 50, text: "The pilot shrugs and takes your price.", effects: [{ kind: "buyFuel", upTo: 15, unitsPerCredit: 3 }] },
          { weight: 50, text: "The pilot takes offence and leaves.", effects: [] },
        ],
      },
      {
        label: "Swap ammo",
        detail: "Ammo for fuel, one for one, up to 15.",
        outcomes: [{ weight: 1, text: "Crates cross over, and fuel comes back.", effects: [{ kind: "swapAmmo", upTo: 15 }] }],
      },
      { label: "Leave", detail: "Nothing happens.", outcomes: [{ weight: 1, text: "You wave them off.", effects: [] }] },
    ],
  },
  {
    id: "ore-rich-asteroid",
    name: "Ore-rich asteroid",
    situation: "A cracked asteroid shows veins of metal ore.",
    choices: [
      {
        label: "Mine it fast",
        detail: "Costs 3 fuel and 3 hull. 8 ore.",
        fuelCost: 3,
        outcomes: [
          { weight: 1, text: "Loose rock hammers the hull.", effects: [{ kind: "damage", hull: 3 }, { kind: "goods", good: ore, units: 8 }] },
        ],
      },
      {
        label: "Mine it carefully",
        detail: "Costs 5 fuel. 8 ore.",
        fuelCost: 5,
        outcomes: [{ weight: 1, text: "A slow, clean cut.", effects: [{ kind: "goods", good: ore, units: 8 }] }],
      },
      { label: "Leave", detail: "Nothing happens.", outcomes: [{ weight: 1, text: "You fly on.", effects: [] }] },
    ],
  },
  encounter("toll-gate", "Toll gate", "A cutter blocks the lane. Its captain wants a fee in unmarked credits.",
    deal("Pay the toll", "The cutter lowers its guns.", { creditCost: 15 }),
    deal("Refuse", "The captain locks on.", {}, fight("corsair-cutter")),
    risk("Run the gate", { fuelCost: 5 }, 60, "You slip past.", [], "A shot clips the stern.", [damage(4)])),
  encounter("glass-forge", "Glass forge", "A solar kiln can fuse a patch to your hull before the next flare.",
    deal("Buy a patch", "The seam cools to a mirror finish.", { creditCost: 10 }, repair(5)),
    risk("Use the hot kiln", { fuelCost: 2 }, 70, "The patch holds.", [repair(6)], "The glass shatters.", [damage(2)])),
  encounter("funeral-orbit", "Funeral orbit", "A ring of memorial satellites drifts toward the sun. A family offers a bounty.",
    deal("Tow the ring", "The lights settle into a higher orbit.", { fuelCost: 5 }, credits(18)),
    deal("Recover the log", "One voice survives on the recorder.", {}, cargo(dataCore, 1))),
  encounter("cold-storage", "Cold storage", "A dead depot has enough battery power to open one bay.",
    deal("Crack the ice", "The lines thaw.", {}, fuel(9)),
    deal("Open the vault", "The manifests are intact.", {}, cargo(dataCore, 1))),
  encounter("mine-choir", "Mine choir", "The mines sing in sequence. A salvage crew will pay for a clear channel.",
    deal("Shoot the relays", "The singing stops.", { ammoCost: 4 }, credits(19)),
    risk("Thread the mines", {}, 55, "The crew follows your wake.", [credits(23)], "A mine wakes.", [damage(5)])),
  encounter("sun-sail", "Sun sail", "An abandoned foil sail still catches light. You can tap it once.",
    deal("Charge reactors", "Your capacitors hum.", { fuelCost: 2 }, charged),
    deal("Cut the rigging", "The foil folds into neat bales.", {}, cargo(scrap, 6))),
  encounter("ghost-market", "Ghost market", "A broker wants ammunition for a colony that vanished years ago.",
    deal("Sell ammunition", "Payment arrives from a dead account.", { ammoCost: 5 }, credits(22)),
    risk("Trace the buyer", { fuelCost: 2 }, 65, "You recover the ledger.", [cargo(dataCore, 1)], "A sentry answers.", [fight("static-wisp")])),
  encounter("racing-beacon", "Racing beacon", "A racing club offers prize money for a fast lap through the rings.",
    risk("Enter the race", { fuelCost: 4 }, 65, "A new course record.", [credits(26)], "You graze a marker.", [damage(3)]),
    deal("Sell telemetry", "The racers buy your charts.", {}, credits(4))),
  encounter("surgical-drones", "Surgical drones", "A hospital swarm mistakes your ship for a patient.",
    deal("Accept a graft", "The drones weld across an old scar.", { fuelCost: 3 }, repair(4)),
    risk("Request surgery", {}, 50, "They rebuild the keel.", [repair(8)], "They remove a healthy panel.", [damage(3)])),
  encounter("black-box", "Black box", "A distress recorder is transmitting military codes in the clear.",
    deal("Deliver the codes", "Fleet control pays for your silence.", { fuelCost: 3 }, credits(11)),
    risk("Answer the call", {}, 60, "The convoy sends its reserve tanker.", [fuel(12)], "Pirates triangulate you.", [fight("scrap-skiff")])),
  encounter("ice-comet", "Ice comet", "A comet crosses the lane. Its tail is rich in reactor fuel.",
    deal("Blast the ice", "The collectors fill with vapour.", { ammoCost: 3 }, fuel(12)),
    deal("Skim the tail", "Ice scours the plating.", {}, damage(2), fuel(7))),
  encounter("mirror-array", "Mirror array", "A broken solar mirror is about to sweep a nearby settlement.",
    deal("Deflect the beam", "The settlement shares its power.", { ammoCost: 2 }, charged, credits(8)),
    deal("Tow the mirror", "The grateful colony repairs your ship.", { fuelCost: 4 }, repair(6))),
  encounter("auction-pod", "Auction pod", "Two sealed lots remain. The auctioneer refuses to open either.",
    risk("Bid on metal", { creditCost: 7 }, 75, "The crate is heavy.", [cargo(ore, 7)], "Only rivets remain.", [cargo(scrap, 2)]),
    risk("Bid on electronics", { creditCost: 9 }, 65, "A pristine archive.", [cargo(dataCore, 1)], "The casing is empty.", [])),
  encounter("gravity-well", "Gravity well", "A research probe hangs just above the point of no return.",
    risk("Dive for it", { fuelCost: 3 }, 70, "The lab confirms recovery.", [credits(24)], "Tidal forces buckle the hull.", [damage(5)]),
    deal("Fire a tether", "You recover the outer shell.", { ammoCost: 1 }, cargo(scrap, 5))),
  encounter("red-crossing", "Red crossing", "A convoy needs an escort through a pirate blockade.",
    deal("Lead the convoy", "The advance clears as the raider turns.", {}, credits(12), fight("corsair-cutter")),
    deal("Lay cover fire", "The last transport escapes.", { ammoCost: 3 }, credits(10))),
  encounter("static-garden", "Static garden", "Metallic blossoms store charge in a drifting field of wires.",
    risk("Tap the roots", {}, 70, "The ship fills with static.", [charged], "The field discharges.", [damage(3)]),
    deal("Collect petals", "You bag the conductive petals.", { fuelCost: 1 }, cargo(ore, 4))),
  encounter("lifeboat", "Last lifeboat", "A lifeboat has air for one more hour. It needs a push to reach the station.",
    deal("Give them fuel", "A mechanic patches your hull in thanks.", { fuelCost: 4 }, repair(5)),
    deal("Hire a tug", "The survivors send their last supply cache.", { creditCost: 8 }, fuel(10))),
  encounter("scrap-press", "Scrap press", "An automated foundry sells a single cycle of its fabrication line.",
    deal("Make armour", "Fresh plates seal the breaches.", { creditCost: 14 }, repair(8)),
    deal("Salvage the dies", "The cutters chew through their mounts.", { ammoCost: 2 }, cargo(scrap, 8))),
  encounter("distress-decoy", "Distress decoy", "A fake distress beacon guards a cache. Its owner is still close.",
    deal("Take the cache", "An armed moth follows the signal.", {}, fuel(8), fight("cinder-moth")),
    deal("Jam the signal", "A patrol pays for the coordinates.", { fuelCost: 2 }, credits(9))),
  encounter("storm-chaser", "Storm chaser", "A scientist wants to test a lightning rod on a moving hull.",
    risk("Carry the rod", {}, 60, "The strike powers the ship.", [charged, credits(8)], "The rod melts.", [damage(4)]),
    deal("Sell a test shot", "The scientist records the discharge.", { ammoCost: 2 }, credits(7))),
];

export const courierEvents: readonly GameEvent[] = [
  encounter("sealed-crates", "Sealed crates",
    "A courier has eight crates for the next shop. One has asked to sit by a window.",
    deal("Carry them", "You sign eight times. The crates countersign.", { cargoRequired: 8 },
      { kind: "delivery", space: 8, payout: 24 }),
    deal("Open them", "Ammo and petty cash. The voice was a packing slip.", { cargoRequired: 8 },
      { kind: "ammo", amount: 10 }, credits(6)),
    deal("Refuse", "The courier tries the next ship.", {})),
  encounter("stranded-pilot", "Stranded pilot",
    "A pilot needs six fuel to reach the station. She has been rowing for an hour.",
    { label: "Give fuel", fuelCost: 6, outcomes: [
      { weight: 50, text: "She wires payment before you can object.", effects: [credits(16)] },
      { weight: 30, text: "She offers a spare from the shuttle.", effects: [{ kind: "module", pool: "support" }] },
      { weight: 20, text: "She waves both oars in thanks.", effects: [] },
    ] },
    deal("Sell fuel", "She pays in full and stows the oars.", { fuelCost: 6 }, credits(10))),
  encounter("research-outpost", "Research outpost",
    "Tuning lasts the whole run. Their last test ship is still visible through the ceiling.",
    risk("Tune the reactor", {}, 70, "They publish the results before you undock.",
      [{ kind: "tuning", output: 0.5, capacity: 0, fuelFactor: 0.8 }],
      "The warranty now covers the entire remaining reactor.",
      [{ kind: "tuning", output: 0, capacity: -2, fuelFactor: 1 }, credits(10)]),
    deal("Sell sensor logs", "Your ship is now a footnote.", { fuelCost: 2 }, credits(10))),
  encounter("wired-weapon-rack", "Wired weapon rack",
    "A wreck still has a loaded weapon rack. Someone wired the release to a bomb.",
    risk("Grab it fast", {}, 65, "You beat the fuse.", [{ kind: "module", pool: "weapon" }],
      "The rack leaves first. In pieces.", [damage(6)]),
    risk("Disarm it", { fuelCost: 4 }, 90, "The timer blinks twelve o’clock.", [{ kind: "module", pool: "weapon" }],
      "There was a second timer.", [damage(3)])),
];

/** Approved in Batch 10, built by T296: they change the shape and use of the deck. */
export const deckEvents: GameEvent[] = [
  { id: "foundry-twins", name: "Foundry twins", situation: "“Two guns. One trigger.” The foundry offers to fuse a pair.",
    choices: [
      deal("Fuse two guns", "Sparks, a clang, and one very smug gun.", {}, { kind: "fuse" }),
      deal("Leave", "Your guns stay single.", {}),
    ] },
  { id: "sealed-gallery", name: "Sealed gallery", situation: "A vault door is wedged into a station wreck.",
    choices: [
      deal("Weld two cells", "The door is braced. Grab it quickly.", {}, { kind: "weld", by: "weld" }, { kind: "vault" }),
      deal("Leave the door", "It stays wedged for the next visitor.", {}),
    ] },
  { id: "shipwrights-crate", name: "Shipwright’s crate", situation: "A shipwright wants a crate hauled to the station.",
    choices: [
      deal("Haul it", "It is marked DO NOT UNFOLD. Yet.", {}, { kind: "crate" }),
      deal("Refuse", "The shipwright sits on the crate and waits.", {}),
    ] },
  { id: "stowaway-tinker", name: "The stowaway tinker", situation: "A mechanic is living in your vents.",
    choices: [
      deal("Give them a workshop", "They move in with forty spanners and a kettle.", {}, { kind: "weld", by: "workshop", adjacent: true }),
      deal("Drop them at the next dock", "They leave a note and take your good spoon.", {}),
    ] },
];

/** Not met on the map: it opens after every third win with a tinker aboard. */
export const tinkerWork: GameEvent = {
  id: "tinker-work",
  name: "The tinker",
  situation: "Three wins. The tinker climbs out of the vents with a spanner.",
  choices: [deal("Pick a module", "Done. Don’t ask about the spare screws.", {}, { kind: "tinker" })],
};

const graft = (label: string, text: string, kind: "splinter" | "leech" | "spark") =>
  deal(label, text, {}, { kind: "graft", graft: kind, hull: 4 });

/** Approved in Batch 10, built by T297: they change what you carry and how your guns work. */
export const weaponEvents: GameEvent[] = [
  { id: "vow-of-one-gun", name: "Vow of one gun", situation: "A gunnery monk will tune one weapon, if you give up the rest.",
    choices: [
      deal("Take the vow", "The monk hums at the barrel for an hour. It is very good now.", {}, { kind: "vow" }),
      deal("Decline", "The monk nods at your other guns, politely.", {}),
    ] },
  { id: "loaned-legend", name: "Loaned legend", situation: "A rental clerk has polished the serial number off a Legendary module.",
    choices: [
      deal("Borrow it", "Sign here, here, and on the warhead.", {}, { kind: "loan", price: 30 }),
      deal("Leave", "The clerk shines it again.", {}),
    ] },
  { id: "grafting-table", name: "The grafting table", situation: "A ship surgeon can graft one trait onto a weapon. It costs some hull.",
    choices: [
      graft("Splinter", "It now shares itself around.", "splinter"),
      graft("Leech", "It looks hungry.", "leech"),
      graft("Spark", "It hasn’t stopped ticking.", "spark"),
      deal("Leave", "The surgeon puts the saw away.", {}),
    ] },
];
