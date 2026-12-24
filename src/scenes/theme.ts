import type { NodeKind } from "../game/map";
import type { ModuleType } from "../game/ship";

export const viewport = { width: 1280, height: 720 };

export const fontFamily = "system-ui, sans-serif";

export const colors = {
  background: 0x0b1020,
  connection: 0x3a4668,
  route: 0xffffff,
  text: "#e6ebff",
  mutedText: "#9aa6cc",
  panel: 0x141b33,
  emptyCell: 0x232c4a,
  track: 0x232c4a,
  good: 0x4fc28a,
  cost: 0xe8a04a,
  fuel: 0xff9f43,
  ammo: 0xe8d84a,
  hull: 0x4fc28a,
  upgrade: 0x6b7bb8,
};

export const nodeStyles: Record<NodeKind, { label: string; color: number }> = {
  start: { label: "Start", color: 0x8b96b8 },
  battle: { label: "Battle", color: 0xe0566b },
  event: { label: "Event", color: 0x9b7bea },
  shop: { label: "Shop", color: 0xe8b84a },
  rest: { label: "Rest stop", color: 0x4fc28a },
  boss: { label: "Boss", color: 0xff7a2f },
};

export const moduleStyles: Record<ModuleType, { label: string; color: number }> = {
  reactor: { label: "Reactor", color: 0xff9f43 },
  weapon: { label: "Weapon", color: 0xe0566b },
  cargoBay: { label: "Cargo bay", color: 0x4aa3e8 },
  thrusters: { label: "Thrusters", color: 0x4fc28a },
  utility: { label: "Utility", color: 0x9b7bea },
};
