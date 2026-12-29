import type { Scene } from "phaser";
import { currentNode, fightTotals, type RunState } from "../game/run";
import { addText } from "./ui";

/** Terminal screens can still be in the last battle, before any payout. */
export function drawRunSummary(scene: Scene, run: RunState, y: number) {
  const { won, damage } = fightTotals(run);
  const act = run.act ?? 1;
  const length = Math.max(...Object.values(run.map).map(n => n.layer));
  const jumps = (act - 1) * length + currentNode(run).layer;
  scene.add.rectangle(640, y, 810, 76, 0x071b26).setStrokeStyle(1, 0x437b91).setDepth(12);
  addText(scene, 640, y - 19, `FLIGHT LOG    /    ACT ${act}    /    SEED ${run.seed}`, 15, "#9cd6ee").setOrigin(0.5).setDepth(13);
  addText(scene, 640, y + 13, `${jumps} ${jumps === 1 ? "jump" : "jumps"}     ·     ${won} ${won === 1 ? "fight" : "fights"} won     ·     ${damage} enemy hull damage`, 20)
    .setOrigin(0.5).setDepth(13);
}
