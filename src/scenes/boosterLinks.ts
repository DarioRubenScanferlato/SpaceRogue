import { resolvedDeck } from "../game/battle";
import { placeModule } from "../game/port";
import { baseModule, boostsFor, coveredCells, moduleOnShip, type Cell, type InstalledModule, type Position, type Ship } from "../game/ship";

export function connections(ship: Ship) {
  if (!ship.installed.some(m => m.module.type === "booster")) return [];
  const deck = resolvedDeck(ship);
  return deck.installed.flatMap(target => boostsFor(deck, target).map(({ source, booster, paired }) => {
    const b = booster.boost;
    const base = baseModule(target);
    const reactor = paired ? deck.installed.find(m => m.module.type === "reactor" &&
      (target.reactorUid === undefined || m.uid === target.reactorUid)) : undefined;
    let effect: string;
    switch (b.kind) {
      case "spacer": effect = `+${b.capacity} capacity · starts unchanged`; break;
      case "fuse": effect = `+${b.progress * 100}% on first break`; break;
      case "vanes": effect = `+${b.evasion * 100}% evasion while active`; break;
      case "braid": effect = base.type === "weapon" ? `−${b.gun} energy/volley` : `−${b.shield} energy/point`; break;
      case "coil": {
        const fitted = moduleOnShip(deck, target);
        effect = fitted.type === "shield" ? (fitted.slipstream?.drives.length ?
          `+${b.progress * 100}% on dodge` : "needs powered thruster") : `−${b.discount} energy/s`;
        break;
      }
      case "punch": effect = `+${b.damage} first hit`; break;
      case "salvage": effect = "third volley free"; break;
      case "governor": effect = base.type === "weapon" && base.cooldownSeconds >= b.threshold ?
        `−${b.seconds}s cooldown` : `+${b.start * 100}% start`; break;
      case "siege": effect = `+${b.damage} first hit` + (paired ? ` · paired −${b.discount} energy` : ""); break;
    }
    return { source, target, reactor, effect };
  }));
}

export function boostDetails(ship: Ship, item: InstalledModule) {
  const links = connections(ship).filter(link => [link.source.uid, link.target.uid, link.reactor?.uid].includes(item.uid));
  const others = new Map<number, Cell[]>();
  const note = links.map(({ source, target, reactor, effect }) => {
    for (const part of [source, target, reactor]) {
      if (part && part.uid !== item.uid) others.set(part.uid, coveredCells(part));
    }
    const name = item.uid === source.uid ? target.module.name : source.module.name;
    return name + " · " + effect;
  });
  if (!note.length && item.module.type === "booster") note.push("No active neighbours");
  return { related: [...others.values()], note: note.join("\n") };
}

/** Compare real fitted stats, including links lost at the old location. */
export function placementChanges(ship: Ship, uid: number, spot: Position) {
  const before = resolvedDeck(ship);
  const after = resolvedDeck(placeModule(ship, { uid, ...spot }));
  const lines: string[] = [];
  const related: Cell[][] = [];
  for (const part of after.installed) {
    if (!["weapon", "shield", "thrusters"].includes(part.module.type)) continue;
    const old = before.installed.find(o => o.uid === part.uid);
    const a = moduleOnShip(before, old ?? part), b = moduleOnShip(after, part);
    const changes: string[] = [];
    function compare(label: string, from: number, to: number) {
      if (from !== to) changes.push(label + " " + from + " → " + to);
    }
    if (a.type === "weapon" && b.type === "weapon") {
      compare("first hit", a.damage + (a.firstHit ?? 0), b.damage + (b.firstHit ?? 0));
      compare("cycle (s)", a.cooldownSeconds, b.cooldownSeconds);
      compare("start %", (a.openingCharge ?? 0) * 100, (b.openingCharge ?? 0) * 100);
      compare("energy", a.energyPerShot, b.energyPerShot);
      if (a.freeEvery !== b.freeEvery) changes.push(b.freeEvery ? "third volley free" : "no free volley");
    } else if (a.type === "shield" && b.type === "shield") {
      compare("capacity", a.capacity, b.capacity);
      compare("energy/point", a.energyPerPoint, b.energyPerPoint);
      compare("first break %", (a.fuse ?? 0) * 100, (b.fuse ?? 0) * 100);
      compare("dodge %", a.slipstream?.drives.length ? a.slipstream.progress * 100 : 0,
        b.slipstream?.drives.length ? b.slipstream.progress * 100 : 0);
    } else if (a.type === "thrusters" && b.type === "thrusters") {
      compare("energy/s", a.upkeep ?? 0, b.upkeep ?? 0);
      compare("active evasion %", Math.round(((a.evasion ?? 0) + (a.vanes?.evasion ?? 0)) * 100),
        Math.round(((b.evasion ?? 0) + (b.vanes?.evasion ?? 0)) * 100));
    }
    if (changes.length) {
      related.push(coveredCells(part));
      lines.push(part.module.name + " · " + changes.join(" · "));
    }
  }
  const moved = after.installed.find(m => m.uid === uid)!;
  const detail = boostDetails(after, moved);
  if (!lines.length && moved.module.type === "booster") lines.push(detail.note);
  return { related: [...related, ...detail.related], note: lines.join("\n") };
}
