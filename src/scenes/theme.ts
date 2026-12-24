import type { NodeKind } from "../game/map";

export const viewport = { width: 1280, height: 720 };

export const fontFamily = "system-ui, sans-serif";

export const colors = {
  background: 0x0b1020,
  connection: 0x3a4668,
  route: 0xffffff,
  text: "#e6ebff",
  mutedText: "#9aa6cc",
};

export const nodeStyles: Record<NodeKind, { label: string; color: number }> = {
  start: { label: "Start", color: 0x8b96b8 },
  battle: { label: "Battle", color: 0xe0566b },
  event: { label: "Event", color: 0x9b7bea },
  shop: { label: "Shop", color: 0xe8b84a },
  rest: { label: "Rest stop", color: 0x4fc28a },
  boss: { label: "Boss", color: 0xff7a2f },
};
