import type { Game, GameObjects, Scene } from "phaser";

/** The screens a run is played on, the one on top first. The menu opens over them (T280). */
export const runScreens = ["route", "battle", "event", "map", "port", "shipSelect"];

type Closer = { close: () => void; layer: number };
/** What Escape would close in each scene, oldest first. */
const open = new WeakMap<Scene, Set<Closer>>();

/**
 * Lets Escape close something for as long as `owner` exists. A higher layer closes first: panels and
 * modal pop-ups are 2, cards and selections 1. Returns a call for when it closes some other way.
 */
export function closesOnEscape(owner: GameObjects.GameObject, close: () => void, layer = 1): () => void {
  const scene = owner.scene;
  const list = open.get(scene) ?? new Set<Closer>();
  open.set(scene, list);
  const closer = { close, layer };
  list.add(closer);
  const off = () => { list.delete(closer); };
  owner.once("destroy", off);
  return off;
}

/** Closes the newest thing of the highest layer. False when nothing was open. */
function closeTop(scene: Scene): boolean {
  const list = open.get(scene);
  const top = [...(list ?? [])].sort((a, b) => a.layer - b.layer).pop();
  if (!top) return false;
  list!.delete(top);
  top.close();
  return true;
}

/** One press of Escape: close what is open, or else open or close the menu. */
export function pressEscape(game: Game): void {
  const active = (key: string) => game.scene.isActive(key) ? game.scene.getScene(key) : undefined;
  const menu = active("menu") ?? active("options");
  // The menu and Options take it as their own way back.
  if (menu) {
    closeTop(menu);
    return;
  }
  const screen = runScreens.map(active).find((scene) => scene !== undefined);
  if (!screen || closeTop(screen)) return;
  screen.scene.launch("menu", { under: screen.scene.key });
  screen.scene.pause();
}
