import type { NodeKind } from "../game/map";
import type { ModuleType } from "../game/ship";

export const viewport = { width: 1280, height: 720 };

export const fontFamily = '"Chakra Petch", system-ui, sans-serif';
export const mono = '"IBM Plex Mono", monospace';

export const colors = {
  background: 0x04101a,
  connection: 0x1e5567,
  route: 0x6ec7ff,
  text: "#f1ead9",
  mutedText: "#8fb4c2",
  panel: 0x0e2c39,
  emptyCell: 0x134050,
  track: 0x134050,
  good: 0x4fe3b4,
  cost: 0xffb03a,
  fuel: 0xffb03a,
  ammo: 0xffd76a,
  goods: 0xad98ef,
  hull: 0x4fe3b4,
  upgrade: 0x6ec7ff,
};

export const nodeStyles: Record<NodeKind, { label: string; color: number }> = {
  start: { label: "Start", color: 0x8b96b8 },
  battle: { label: "Battle", color: 0xff6a4e },
  event: { label: "Event", color: 0xad98ef },
  shop: { label: "Shop", color: 0xe8b84a },
  rest: { label: "Rest stop", color: 0x4fe3b4 },
  boss: { label: "Boss", color: 0xff7a2f },
};

export const moduleStyles: Record<ModuleType, { label: string; color: number }> = {
  reactor: { label: "Reactor", color: 0xffb03a },
  weapon: { label: "Weapon", color: 0xff414d },
  shield: { label: "Shield", color: 0x27edff },
  cargoBay: { label: "Cargo bay", color: 0x4aa3e8 },
  thrusters: { label: "Thrusters", color: 0x4fe3b4 },
  dronePort: { label: "Drone port", color: 0xff90ce },
  utility: { label: "Utility", color: 0xad98ef },
};
