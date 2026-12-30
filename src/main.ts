import "@fontsource/chakra-petch/latin-500.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import { AUTO, Game, GameObjects, Scale } from "phaser";
import { startMusic } from "./scenes/audio/music";
import { BattleScene } from "./scenes/BattleScene";
import { EventScene } from "./scenes/EventScene";
import { pressEscape } from "./scenes/escape";
import { MenuScene } from "./scenes/MenuScene";
import { HomeScene } from "./scenes/HomeScene";
import { MapScene } from "./scenes/MapScene";
import { OptionsScene } from "./scenes/OptionsScene";
import { PortScene } from "./scenes/PortScene";
import { ShipSelectScene } from "./scenes/ShipSelectScene";
import { RouteScene } from "./scenes/RouteScene";
import { colors, fitRenderScale, renderScale, viewport } from "./scenes/theme";

// Canvas text measures its glyphs only when created.
await Promise.allSettled([
  document.fonts.load('500 16px "Chakra Petch"'),
  document.fonts.load('500 14px "IBM Plex Mono"'),
]);

const game = new Game({
  type: AUTO,
  parent: "game",
  width: Math.round(viewport.width * renderScale),
  height: Math.round(viewport.height * renderScale),
  backgroundColor: colors.background,
  // Keeps the pixel art sharp when the window scales it, and the text smooth.
  smoothPixelArt: true,
  scale: { mode: Scale.FIT, autoCenter: Scale.CENTER_BOTH },
  scene: [HomeScene, ShipSelectScene, PortScene, MapScene, BattleScene, EventScene, OptionsScene, RouteScene, MenuScene],
});

// Sound may only start from a click or a key press.
window.addEventListener("pointerdown", startMusic);
window.addEventListener("keydown", startMusic);
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !event.repeat) pressEscape(game);
});

/** Redraws what is already on screen at the new scale, without restarting a scene. */
function sharpen(child: GameObjects.GameObject) {
  if (child instanceof GameObjects.Text) child.setResolution(renderScale);
  if (child instanceof GameObjects.Container) child.list.forEach(sharpen);
}

window.addEventListener("resize", () => {
  if (!fitRenderScale()) return;
  game.scale.setGameSize(Math.round(viewport.width * renderScale), Math.round(viewport.height * renderScale));
  for (const scene of game.scene.getScenes(false)) {
    scene.cameras?.main?.setZoom(renderScale);
    scene.children?.list.forEach(sharpen);
  }
});
