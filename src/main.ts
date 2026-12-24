import { AUTO, Game, Scale } from "phaser";
import { MapScene } from "./scenes/MapScene";
import { PortScene } from "./scenes/PortScene";
import { ShipSelectScene } from "./scenes/ShipSelectScene";
import { colors, viewport } from "./scenes/theme";

new Game({
  type: AUTO,
  parent: "game",
  width: viewport.width,
  height: viewport.height,
  backgroundColor: colors.background,
  scale: { mode: Scale.FIT, autoCenter: Scale.CENTER_BOTH },
  scene: [ShipSelectScene, PortScene, MapScene],
});
