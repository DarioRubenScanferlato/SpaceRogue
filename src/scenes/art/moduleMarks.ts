/** The mark that tells one module from the others of its type: a colour and a 4×4 glyph on a fitted part.
 * `*` is the mark's colour, `+` its highlight and `#` bare metal. */
import type { Ramp } from "./pixels";

export const moduleMarks: Record<string, [Ramp, string]> = {
  // Reactors
  "fission-core": ["yellow", ".**./*++*/*++*/.**."],
  "lean-burner": ["orange", "..*./.**./.++./..#."],
  "surge-core": ["ice", "..+*/.+*./.*+./*+.."],
  "twin-loop-core": ["yellow", "**../*+*./.*+*/..**"],
  "breeder-core": ["green", "*..*/.++./.++./*..*"],
  "blast-core": ["red", "*.+./.++*/*++./.+.*"],
  "deep-well-core": ["purple", "****/*..*/*++*/.**."],
  "overdrive-core": ["orange", "*.*./+*+*/.+.+/#.#."],

  // Weapons
  "pulse-laser": ["red", ".**./*++*/*++*/.**."],
  "ion-cannon": ["cyan", "*.*./.+.*/*.+./.*.*"],
  "rail-driver": ["yellow", "####/.++./.**./####"],
  "ember-needle": ["orange", "..+./.++./*++*/.**."],
  "split-beam": ["ice", "*..*/.**./.++./*..*"],
  "twin-pulse": ["red", "++../++../..**/..**"],
  "slug-cannon": ["brown", ".##./#++#/#**#/.##."],
  "flechette-rack": ["yellow", "+.+./*.*./.+.+/.*.*"],
  disruptor: ["ice", ".**./*..*/*.++/.+.."],
  "needle-laser": ["green", "...+/..*./.*../*..."],
  "siege-lance": ["red", "#.../##++/##**/#..."],
  "plasma-thrower": ["orange", "*+../+++*/*++./..*+"],
  "spike-driver": ["steel", "..#./###+/###+/..#."],
  "ward-hammer": ["ice", "####/#**#/.++./.++."],
  "flash-boiler": ["orange", ".+.+/+.+./****/*++*"],
  "cascade-beam": ["purple", "*.../**../***./++++"],
  "tar-launcher": ["green", ".*../***./*+**/.**."],
  "leech-beam": ["purple", "*..*/*..*/.++./..+."],
  "arc-net": ["cyan", "*.*./.+.+/*.*./.+.+"],
  "painter-laser": ["orange", ".**./*+.*/*.+*/.**."],

  // Cargo bays
  "cargo-pod": ["yellow", ".##./#**#/#**#/.##."],
  "cargo-hold": ["brown", "####/#**#/####/#**#"],
  "cargo-rack": ["steel", "#.#./####/#.#./####"],
  "side-pod": ["green", ".+../+**./+**./.+.."],
  "bulk-hold": ["cyan", "**+*/**+*/++++/**+*"],
  "armoured-hold": ["hull", "####/#++#/#++#/.##."],
  "compressed-hold": ["brown", "+..+/.++./.**./*..*"],
  "trade-hold": ["yellow", ".**./*+../..+*/.**."],
  "fuel-bladder": ["orange", "..+./.*+./****/.**."],
  "ammo-magazine": ["yellow", "#.#./+.+./*.*./*.*."],

  // Thrusters
  "vector-jets": ["cyan", "..*./****/.++./..*."],
  "combat-thrusters": ["red", "*.*./.*.*/.*.*/*.*."],
  afterburner: ["orange", "..**/.++*/.++*/..**"],
  "fuel-injected-thrusters": ["orange", "..+./.*+*/.***/++++"],
  "feint-jets": ["purple", "*.../.*.+/..+./.+.*"],
  "micro-jets": ["ice", "..../.++./.**./...."],
  "drift-fins": ["steel", "...#/..##/.##+/##++"],
  "escape-burner": ["yellow", ".++./+**+/*..*/*..*"],

  // Utilities
  "hull-bracing": ["steel", "#..#/####/#++#/#..#"],
  "capacitor-bank": ["ice", "#.#./+.+./+.+./#.#."],
  "fuel-recycler": ["green", ".***/*.../...*/***."],
  "shield-amplifier": ["cyan", ".**./*..*/.++./..+."],
  "keel-frame": ["hull", "####/.++./.++./..#."],
  "salvage-arm": ["yellow", ".**./.**./#..#/#..#"],
  "kindling-injector": ["orange", "..*./.**+/*++*/.**."],
  "rhythm-counter": ["red", "...*/..**/.+**/++**"],
  "emergency-vent": ["orange", "****/..../++++/...."],
  "targeting-array": ["red", ".#../###./.#.+/..++"],
  "damage-control": ["red", ".++./++++/.++./.**."],
  "repair-gantry": ["yellow", "####/.*../.*../+++."],
  "ammo-fabricator": ["yellow", "+..+/*..*/####/.##."],
  "sensor-mast": ["green", "+++./..#./.##./.##."],
  "opportunist-targeter": ["purple", "..+./.+../.++*/..*."],

  // Shields
  "deflector-screen": ["cyan", "**../..*./..*./**.."],
  "heavy-screen": ["cyan", "****/*++*/*++*/.**."],
  "flicker-screen": ["cyan", "*.*./..../.*.*/...."],
  "pip-screen": ["cyan", "..../.**./.**./...."],
  "bastion-lattice": ["steel", "#*#*/*#*#/#*#*/*#*#"],
  "idle-charge-screen": ["yellow", "****/..+./.+../****"],
  "fuel-fed-barrier": ["orange", "..*./.*+*/.*+*/..*."],
  "ablative-shell": ["brown", "##.#/#.##/##.#/#.##"],
  "emergency-bubble": ["red", ".++./+..+/+**+/.++."],
  "mirror-veil": ["ice", "#..+/..+./.+../+..#"],
  "siphon-screen": ["green", "**../*++./.++*/..**"],
  "hardened-screen": ["hull", ".##./####/#++#/.##."],
  "damper-screen": ["purple", "*..*/*..*/*..*/++++"],
  "surge-lattice": ["yellow", "*#.+/#.+#/.+#*/+#*#"],
  "flywheel-barrier": ["green", ".**./*#+*/*+#*/.**."],

  // Drone ports
  "strike-drone-port": ["orange", "..*./*++*/.++./*..*"],
  "guard-drone-port": ["ice", "*..*/.##./.++./*..*"],
  "repair-drone-port": ["green", "*.+*/.++./.++./*..*"],
  "ember-drone-port": ["red", "*..*/.+../+*+./*..*"],
  "needle-drone-port": ["cyan", "*..*/..+./.+../*..*"],
  "shield-tender-port": ["cyan", "#..#/.**./*++*/#**#"],

  // Upgrade modules
  "punch-die": ["red", ".#../###./.#../.++."],
  "long-cycle-governor": ["ice", ".##./#+.#/#++#/.##."],
  "salvage-breech": ["green", "+.+./#.#./#.#./*.*."],
  "siege-cradle": ["red", "#..#/#++#/#**#/.##."],
  "field-spacer": ["ice", "#..#/*..*/*..*/#..#"],
  "fast-fuse": ["yellow", "..++/.++./..++/.+.."],
  "vector-vanes": ["green", "*.../.*.*/..*./*..."],
  "copper-braid": ["brown", "*.+./+*.+/.+*./+.+*"],
  "slipstream-coil": ["cyan", "***./..+*/.++*/*++."],

  // Station rewards that come with new cells
  "outrigger-battery": ["red", "*..*/*..*/++++/#..#"],
  "keel-bunker": ["steel", "####/####/.##./..#."],
  "vane-reactor": ["green", "*.+./.*.+/+.*./.+.*"],
};
