import type { GameEvent } from "../game/event";
import type { NonEmpty } from "../game/run";

/** Beta copy only. Keep the approved costs, probabilities and effects in events.ts. */
const situations: Record<string, string> = {
  "silent-freighter": "The freighter ignores six hails. On the seventh, someone turns the lights off.",
  "ion-squall": "The forecast says clear skies. The forecast antenna is now liquid.",
  "fuel-peddler": "Nell sells fuel by the bucket. She needs the bucket back. It’s her helmet.",
  "ore-rich-asteroid": "Someone has painted a dotted line around the asteroid and written TEAR HERE.",
  "toll-gate": "A cutter demands a toll. The captain is still inflating the little booth.",
  "glass-forge": "The kiln can patch your hull. Its last customer is visible through the floor.",
  "funeral-orbit": "The memorial lights are falling into the sun. A family asks you to tow them back up.",
  "cold-storage": "The depot has power for one door. Someone has scratched BOTH off the switch.",
  "mine-choir": "The mines are singing in rounds. A salvage crew will pay you to end the concert.",
  "sun-sail": "A solar sail drifts past. Its owner is still trying to fold the instructions.",
  "ghost-market": "A colony wants ammunition. You attended its funeral nine years ago.",
  "racing-beacon": "The racing club has waived the entry fee and most of the safety regulations.",
  "surgical-drones": "A hospital swarm asks your ship to cough. The ship coughs. You did not know it could.",
  "black-box": "A recorder broadcasts classified codes. Every third digit comes with a helpful mnemonic.",
  "ice-comet": "Nell marks a fuel-rich comet on your chart. She’s circled the entire tail in gravy.",
  "mirror-array": "The solar mirror is turning toward a town. The town is frantically waving a towel.",
  "auction-pod": "Two lots remain. The auctioneer swears the rattling started after the catalog went to print.",
  "gravity-well": "A probe inches toward a black hole. Its lab would like the probe back. Failing that, the receipt.",
  "red-crossing": "A convoy needs an escort. The pirate blockade has just asked for a head count.",
  "static-garden": "The wire flowers turn to face your reactor. So do the ones in the sealed sample jar.",
  lifeboat: "An hour of air left. The lifeboat pilot is reading a bedtime story over the open channel.",
  "scrap-press": "The foundry offers one press cycle. A very flat spanner slides out of the return slot.",
  "distress-decoy": "A distress call repeats every eight seconds. On the fourth loop the victim sneezes twice.",
  "storm-chaser": "The scientist needs a volunteer for a lightning test. Your hull already has a chalk X.",
};

const replies: Record<string, string> = {
  "The holds are yours.": "The cargo is yours. The light switch is still warm.",
  "The storm batters the ship.": "The hull takes a beating. The forecast updates to light drizzle.",
  "The pilot fills your tanks.": "Nell tips the bucket very slowly. Neither of you breathes.",
  "The pilot shrugs and takes your price.": "Nell accepts. Apparently the first price included the bucket.",
  "The pilot takes offence and leaves.": "Nell puts her helmet on and cuts the feed. A little fuel runs down the visor.",
  "The singing stops.": "The last note hangs there. Someone on the salvage channel claps once.",
  "The crew follows your wake.": "The crew slips through behind you. The mines start a second verse.",
  "A mine wakes.": "A bass mine comes in early. You feel it in your teeth.",
  "They rebuild the keel.": "The keel is good as new. A nurse gives the ship a sticker.",
  "They remove a healthy panel.": "They remove a healthy panel and ask if you want to keep it in a jar.",
  "The drones weld across an old scar.": "The weld holds. The ship is asked to avoid stairs for a week.",
  "A mechanic patches your hull in thanks.": "The mechanic patches your hull. You stay on the channel for the last page.",
  "The survivors send their last supply cache.": "The tug takes the line. A supply canister bumps gently against your airlock.",
  "The casing is empty.": "You own a small, expensive volume of vacuum.",
  "The rod melts.": "The lightning rod is now a lightning puddle. The scientist asks for a photograph.",
};

function mapAll<T>(items: NonEmpty<T>, change: (item: T) => T): NonEmpty<T> {
  const [first, ...others] = items;
  return [change(first), ...others.map(change)];
}

export function betaVoice(events: NonEmpty<GameEvent>) {
  return mapAll(events, event => ({
    ...event,
    situation: situations[event.id] ?? event.situation,
    choices: mapAll(event.choices, choice => ({
      ...choice,
      outcomes: mapAll(choice.outcomes, outcome => ({ ...outcome, text: replies[outcome.text] ?? outcome.text })),
    })),
  }));
}
