import "@fontsource/chakra-petch/latin-500.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import { AUTO, Game, Scale } from "phaser";
import { BattleScene } from "./scenes/BattleScene";
import { EventScene } from "./scenes/EventScene";
import { HomeScene } from "./scenes/HomeScene";
import { MapScene } from "./scenes/MapScene";
import { PortScene } from "./scenes/PortScene";
import { ShipSelectScene } from "./scenes/ShipSelectScene";
import { colors, renderScale, viewport } from "./scenes/theme";

// Canvas text measures its glyphs only when created.
await Promise.allSettled([
  document.fonts.load('500 16px "Chakra Petch"'),
  document.fonts.load('500 14px "IBM Plex Mono"'),
]);

new Game({
  type: AUTO,
  parent: "game",
  width: viewport.width * renderScale,
  height: viewport.height * renderScale,
  backgroundColor: colors.background,
  // Keeps the pixel art sharp when the window scales it, and the text smooth.
  smoothPixelArt: true,
  scale: { mode: Scale.FIT, autoCenter: Scale.CENTER_BOTH },
  scene: [HomeScene, ShipSelectScene, PortScene, MapScene, BattleScene, EventScene],
});
