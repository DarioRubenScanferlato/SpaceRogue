/**
 * T288. One shape for each station reward, so a hull says which of them it carries. Each is drawn as it sits
 * above the hull's centre line: the top row is farthest out, the nose is to the right. No Phaser here.
 *
 * `.` empty, `H` hull plate, `W` wing plate, `m` metal, `M` shadowed mechanism, `T` trim, `A` accent,
 * `G` glow, `S` the livery's bright paint.
 */
export interface RewardShape {
  rows: readonly string[];
  /** What is left when the reward's module has been sold or packed. Perks can't be. */
  bare?: readonly string[];
  /** The column it would start at, given the columns of the cells it grew on. */
  start(from: number, to: number, width: number): number;
  /** Its left column breathes fire. */
  jets?: boolean;
}

const centred = (from: number, to: number, width: number) => Math.round((from + to + 1 - width) / 2);
const aft = (by: number) => (from: number) => from - by;

export const rewardShapes: Readonly<Record<string, RewardShape>> = {
  // Two thin blades swept aft.
  "trim-fins": { start: aft(8), rows: [
    "TT..............",
    "mWT.....TT......",
    ".mWWT...mWT.....",
    "..mWWWT..mWWT...",
    "...mWWWWT.mWWWT.",
    "....mWWWWW.mWWWW",
    "....MMMMMM..MMMM",
  ] },
  // A jointed arm reaching forward, with a torch alight at the end.
  "salvage-welder": { start: from => from, rows: [
    ".....mmm........",
    "....mMMmmm......",
    "...mm....mmm....",
    "..mm.......mmSm.",
    ".MmM.........mSG",
    ".mmm........mm.G",
    "AAAAAA..........",
    "MMMMMM..........",
  ] },
  // Armour in separate bolted bricks, two courses of them.
  "reactive-plating": { start: centred, rows: [
    "SmmM.SmmM.SmmM",
    "mAAM.mAAM.mAAM",
    "MMMM.MMMM.MMMM",
    "..............",
    "SmmM.SmmM.SmmM",
    "mAAM.mAAM.mAAM",
    "MMMM.MMMM.MMMM",
  ] },
  // A fat saddle tank strapped down on two feet.
  "keel-bunker": { start: centred, rows: [
    "..mHHHHHHHHHHm..",
    ".mHHTHHHHHHTHHm.",
    "mHHHTHHSSHHTHHHm",
    "mHHHTHHHHHHTHHHm",
    ".mmmMmmmmmmMmmm.",
    "....MM....MM....",
  ], bare: [
    "................",
    "................",
    "....T.....T.....",
    "...M.M...M.M....",
    "..MMMMM.MMMMM...",
    "....MM....MM....",
  ] },
  // Twin rails running far forward from a small breech, braced along the way.
  "long-barrels": { start: aft(4), rows: [
    ".HHHH...M.......M.......",
    "HHmmHHmmMmmmmmmmMmmmmmMG",
    "HmSSmH..M.......M.......",
    "HHmmHHmmMmmmmmmmMmmmmmMG",
    ".HHHH...M.......M.......",
    ".MMMM...................",
  ] },
  // A gun pod of its own, held out on two angled struts, its barrels well clear of the hull.
  "outrigger-battery": { start: centred, rows: [
    "..MHHHHHHm......",
    "..HHSSHHHMmmmmmG",
    "..HHHHHHHm......",
    "..HHSSHHHm......",
    "..MHHHHHHMmmmmmG",
    ".....mm..mm.....",
    "....mm..mm......",
    "..MMMMMMMMMM....",
  ], bare: [
    "................",
    "..M.......M.....",
    "..MM.....MM.....",
    "..MM.....MM.....",
    "..MMMMMMMMM.....",
    ".....mm..mm.....",
    "....mm..mm......",
    "..MMMMMMMMMM....",
  ] },
  // A comb of radiator vanes over a lit manifold.
  "vane-reactor": { start: aft(3), rows: [
    "T...T...T...",
    "mT..mT..mT..",
    ".mT..mT..mT.",
    ".mT..mT..mT.",
    "..mA..mA..mA",
    "..mA..mA..mA",
    ".MMMMMMMMMM.",
    ".MGGmGGmGGM.",
  ], bare: [
    "............",
    "............",
    "............",
    ".M...M...M..",
    "..M...M...M.",
    "..M...M...M.",
    ".MMMMMMMMMM.",
    ".MMMmMMmMMM.",
  ] },
  // Two nozzles of its own, with elbowed pipes feeding them.
  "exhaust-feed": { start: aft(8), jets: true, rows: [
    "GMAAMmmmmmmm....",
    "GMAAMMMMMMMMm...",
    "GMAAM......Mm...",
    "...........Mm...",
    "GMAAM......Mm...",
    "GMAAMmmmmmmmmmm.",
    "GMAAMMMMMMMMMMM.",
  ] },
  // A wound ring around a bright core.
  "auxiliary-coil": { start: centred, rows: [
    "...mmmm...",
    ".mmTMTMmm.",
    ".mTMMMMTm.",
    "mMMGGGGMMm",
    "mTMGSSGMTm",
    ".mMMMMMMm.",
    ".mmTMTMmm.",
    "...MMMM...",
  ] },
};
