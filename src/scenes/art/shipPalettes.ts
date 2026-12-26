/** Material ids stored in the sprite grid, then resolved to colors through a palette. */

export const M = {
  EMPTY: 0,
  HULL: 1, // base plating — becomes light/shadow in the shading pass
  WING: 2, // wing plating — shaded like hull, slightly different ramp
  GLASS: 3,
  GLASS_HI: 4,
  TRIM: 5, // livery accent
  ACCENT: 6, // secondary paint
  METAL: 7, // drive housings, hardpoints
  MECH: 8, // mechanical recesses
  GLOW: 9, // drive core
  SIGNATURE: 10, // faction sigil / bright paint
  OUTLINE: 11,
} as const;

export const SHADE = {
  LIGHT: 20,
  MID: 21,
  DARK: 22,
  DEEP: 23,
} as const;

export type PaletteColors = {
  light: string;
  mid: string;
  shadow: string;
  deep: string;
  trim: string;
  accent: string;
  glass: string;
  glassHi: string;
  metal: string;
  mech: string;
  glow: string;
  glowHi: string;
  outline: string;
  sig: string;
  star: string;
};

export type Palette = {
  id: string;
  name: string;
  mood: string;
  c: PaletteColors;
};

export const PALETTES: Palette[] = [
  {
    id: "ferric",
    name: "Ferric Standard",
    mood: "workhorse orbital hauler",
    c: {
      light: "#cfd9e0",
      mid: "#8a9ba8",
      shadow: "#5b6d7a",
      deep: "#38474f",
      trim: "#ffb03a",
      accent: "#e5623f",
      glass: "#63c7e8",
      glassHi: "#d6f6ff",
      metal: "#9aa6ad",
      mech: "#2a3742",
      glow: "#6ec7ff",
      glowHi: "#eafaff",
      outline: "#101c24",
      sig: "#ffb03a",
      star: "#9fd8ff",
    },
  },
  {
    id: "molten",
    name: "Molten Corsair",
    mood: "raider, hot running",
    c: {
      light: "#ffd7a0",
      mid: "#e0763c",
      shadow: "#a83b26",
      deep: "#5e1f18",
      trim: "#ffe06a",
      accent: "#1b2b3a",
      glass: "#ffd23f",
      glassHi: "#fff6c8",
      metal: "#7c5a4a",
      mech: "#31170f",
      glow: "#ff5f2e",
      glowHi: "#ffe58a",
      outline: "#22100c",
      sig: "#ffe06a",
      star: "#ffc48a",
    },
  },
  {
    id: "glacial",
    name: "Glacial Liner",
    mood: "polite deep-freeze transit",
    c: {
      light: "#f2fbff",
      mid: "#b9d8e8",
      shadow: "#7ba3bd",
      deep: "#43607a",
      trim: "#ff8fa3",
      accent: "#2fb6a8",
      glass: "#5ad2ff",
      glassHi: "#ffffff",
      metal: "#c9d6de",
      mech: "#2b3f52",
      glow: "#8ef0ff",
      glowHi: "#ffffff",
      outline: "#17293b",
      sig: "#2fb6a8",
      star: "#cfeeff",
    },
  },
  {
    id: "toxic",
    name: "Toxic Salvage",
    mood: "unlicensed reactor, probably",
    c: {
      light: "#d8f0a0",
      mid: "#7fae3f",
      shadow: "#4c7529",
      deep: "#2a4419",
      trim: "#f4e25c",
      accent: "#2b2b2b",
      glass: "#c6ff5e",
      glassHi: "#f6ffe0",
      metal: "#8f9a72",
      mech: "#1f2a16",
      glow: "#b6ff3c",
      glowHi: "#f2ffd8",
      outline: "#141d10",
      sig: "#f4e25c",
      star: "#d9ffa1",
    },
  },
  {
    id: "obsidian",
    name: "Obsidian Blade",
    mood: "stealth contract, deniable",
    c: {
      light: "#6f7f8c",
      mid: "#3f4a55",
      shadow: "#28313a",
      deep: "#161c22",
      trim: "#ff4d6d",
      accent: "#8f2d4a",
      glass: "#2de2e6",
      glassHi: "#c9fffe",
      metal: "#4d5a66",
      mech: "#10151a",
      glow: "#ff3b6b",
      glowHi: "#ffd0dc",
      outline: "#07090c",
      sig: "#ff4d6d",
      star: "#9fb6c6",
    },
  },
  {
    id: "solar",
    name: "Solar Regalia",
    mood: "diplomatic yacht",
    c: {
      light: "#fff2cf",
      mid: "#f2c14e",
      shadow: "#b9791f",
      deep: "#6f4211",
      trim: "#2f5d7c",
      accent: "#d94f30",
      glass: "#ffe9a8",
      glassHi: "#fffdf2",
      metal: "#e0b25e",
      mech: "#3b2a14",
      glow: "#ffd45e",
      glowHi: "#fff8d9",
      outline: "#2c1c0b",
      sig: "#d94f30",
      star: "#ffe3a1",
    },
  },
  {
    id: "candy",
    name: "Candy Jet",
    mood: "air-race exhibition craft",
    c: {
      light: "#ffffff",
      mid: "#ff7ab6",
      shadow: "#d43f77",
      deep: "#7d2149",
      trim: "#3ad1ff",
      accent: "#ffd84d",
      glass: "#7ef0ff",
      glassHi: "#ffffff",
      metal: "#cfd6df",
      mech: "#3a2a44",
      glow: "#ff8ad4",
      glowHi: "#ffe6f5",
      outline: "#2b1a2b",
      sig: "#3ad1ff",
      star: "#ffd9ec",
    },
  },
  {
    id: "verdant",
    name: "Verdant Union",
    mood: "terraforming consortium",
    c: {
      light: "#e6f4d9",
      mid: "#9fbf8f",
      shadow: "#5f8467",
      deep: "#35513f",
      trim: "#f0a53c",
      accent: "#3b6b52",
      glass: "#8ce0c0",
      glassHi: "#eafff6",
      metal: "#a8b3a0",
      mech: "#26372c",
      glow: "#66f0b8",
      glowHi: "#e2fff2",
      outline: "#17231c",
      sig: "#f0a53c",
      star: "#c7f0d8",
    },
  },
  {
    id: "harbor",
    name: "Harbor Yellow",
    mood: "tug & tender fleet",
    c: {
      light: "#f6e7b8",
      mid: "#e3b23c",
      shadow: "#a87c22",
      deep: "#5f4715",
      trim: "#26303a",
      accent: "#4c9ad1",
      glass: "#bfe6ff",
      glassHi: "#ffffff",
      metal: "#8d9aa5",
      mech: "#26303a",
      glow: "#57c8ff",
      glowHi: "#e8f8ff",
      outline: "#1a222a",
      sig: "#4c9ad1",
      star: "#ffe9ac",
    },
  },
  {
    id: "abyssal",
    name: "Abyssal Drift",
    mood: "hull-organic, unclear origin",
    c: {
      light: "#b7a8ff",
      mid: "#5b4b9e",
      shadow: "#372b6b",
      deep: "#1e1740",
      trim: "#4ff0d1",
      accent: "#ff6fb0",
      glass: "#7cf6ff",
      glassHi: "#e9feff",
      metal: "#6b6290",
      mech: "#150f2c",
      glow: "#4ff0d1",
      glowHi: "#ddfff8",
      outline: "#0c0819",
      sig: "#ff6fb0",
      star: "#c2b4ff",
    },
  },
  {
    id: "copper",
    name: "Copper Junker",
    mood: "assembled from nine bad decisions",
    c: {
      light: "#f0c9a0",
      mid: "#c07a4a",
      shadow: "#8a4f30",
      deep: "#4d2a19",
      trim: "#6fbfa1",
      accent: "#3c5a6b",
      glass: "#8fe6c8",
      glassHi: "#eafff8",
      metal: "#9d8a7a",
      mech: "#2c1d16",
      glow: "#ff9f5a",
      glowHi: "#ffe2c4",
      outline: "#1c120c",
      sig: "#6fbfa1",
      star: "#ffcaa0",
    },
  },
  {
    id: "polar",
    name: "Polar Vanguard",
    mood: "fleet issue, cold lane",
    c: {
      light: "#eaf4ff",
      mid: "#8fa9c4",
      shadow: "#4f6a88",
      deep: "#28405c",
      trim: "#ffcf5c",
      accent: "#c9412f",
      glass: "#9fd8ff",
      glassHi: "#ffffff",
      metal: "#b3c3d4",
      mech: "#1b2a3b",
      glow: "#7fd0ff",
      glowHi: "#f0fbff",
      outline: "#101a26",
      sig: "#c9412f",
      star: "#cfe4ff",
    },
  },
];

export function materialColor(mat: number, p: Palette): string {

  const k = p.c;
  switch (mat) {
    case M.HULL:
      return k.mid;
    case M.WING:
      return k.mid;
    case SHADE.LIGHT:
      return k.light;
    case SHADE.MID:
      return k.mid;
    case SHADE.DARK:
      return k.shadow;
    case SHADE.DEEP:
      return k.deep;
    case M.GLASS:
      return k.glass;
    case M.GLASS_HI:
      return k.glassHi;
    case M.TRIM:
      return k.trim;
    case M.ACCENT:
      return k.accent;
    case M.METAL:
      return k.metal;
    case M.MECH:
      return k.mech;
    case M.GLOW:
      return k.glow;
    case M.SIGNATURE:
      return k.sig;
    case M.OUTLINE:
      return k.outline;
    default:
      return "transparent";
  }
}
