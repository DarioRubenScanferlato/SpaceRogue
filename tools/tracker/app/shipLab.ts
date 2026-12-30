import { shipGrowth } from "../shared/shipGrowth";
import { shipIdeas } from "../shared/shipIdeas";
import { GENE_LABELS, genesFromSeed } from "../../../src/game/hull";
import { opponentSprite } from "../../../src/scenes/art/generatedShip";
import { PALETTES } from "../../../src/scenes/art/shipPalettes";
import { traits } from "../shared/shipTraits";

export function shipLab(root: HTMLElement) {
  const select = (label: string, names: string[]) =>
    `<label>${label} <select>${names.map(name => `<option>${name}</option>`).join("")}</select></label>`;
  root.innerHTML = `<h2>Ship lab <span class="tag">T248 · experiment</span></h2>
    <p>Compare a generated ship with a refit on the same seed. These numbers replace the starting rolls for this comparison only.</p>
    <div class="toolbar"><label>Seed <input type="number" min="1" max="2147483647" value="2"></label>
    <button>Next seed</button><button>Reset refit</button></div>
    <div class="toolbar">${select("Hull", GENE_LABELS.hull)}${select("Drive", GENE_LABELS.drive)}${select("Paint", PALETTES.map(p => p.name))}
      ${select("Wing", GENE_LABELS.wing)}${select("Bridge", GENE_LABELS.bridge)}${select("Livery", GENE_LABELS.livery)}</div>
    <div class="ship-pair" aria-live="polite"></div>
    <p>Broader bodies trade evasion for hull. More sustained output costs opening energy. Sponsor colours trade cargo for credits. Try changing one trait at a time.</p>
    <h3 id="growth">From starter to flagship · T249</h3>
    <p>Change Seed, Hull, Bridge or Paint above. Follow one ship through two upgrades, then compare two endings.
    The examples fix the drive, wings and markings for each loadout. These are visual studies at the same scale. Deck fit and balance are untested.</p>
    <div class="ship-pair growth"></div>
    <p><strong>Recommendation</strong> Let fitted equipment change the outline. Keep the cockpit and central hull recognisable.
    Use paint for milestones. Paint alone keeps the starter readable but gives little clue about what the ship can do.</p>
    <h3>What could this ship do differently?</h3>
    <p>Each row is a separate proposal. Matches for the refit appear first. These ideas do not change the numbers above.
    Try Twin boom, Rail array and Sensor bulb. Pick just one perk for the run. Paint contracts would be optional, so you could keep your favourite colour.</p>
    <div style="overflow-x:auto"><table><thead><tr><th>Feature</th><th>Proposed bonus</th><th>Choice it creates</th></tr></thead><tbody></tbody></table></div>`;
  const input = root.querySelector("input")!;
  const controls = Array.from(root.querySelectorAll("select"));
  const pair = root.querySelector<HTMLElement>(".ship-pair")!;
  function draw(reset = false) {
    if (!input.checkValidity() || !input.value) return;
    const seed = input.valueAsNumber;
    const genes = genesFromSeed(seed);
    const paint = seed % PALETTES.length;
    if (reset) controls.forEach((s, i) => s.selectedIndex = [genes.hull, genes.drive, paint, genes.wing, genes.bridge, genes.livery][i]!);
    const base = traits(seed, genes.hull, genes.drive, paint);
    const other = traits(seed, controls[0]!.selectedIndex, controls[1]!.selectedIndex, controls[2]!.selectedIndex);
    other.genes.wing = controls[3]!.selectedIndex;
    other.genes.bridge = controls[4]!.selectedIndex;
    other.genes.livery = controls[5]!.selectedIndex;
    root.querySelector("tbody")!.innerHTML = shipIdeas.map(([part, name, bonus, choice]) => {
      const match = name === (part === "paint" ? other.palette.name : GENE_LABELS[part][other.genes[part]]);
      return { match, row: `<tr><th scope="row">${name}<br><small>${part} ${match ? "· Refit" : ""}</small></th>
        <td>${bonus}</td><td>${choice}</td></tr>` };
    }).sort((a, b) => Number(b.match) - Number(a.match)).map(item => item.row).join("");
    pair.replaceChildren();
    for (const t of [base, other]) {
      const card = document.createElement("section");
      const value = (key: "hull" | "dodge" | "reserve" | "output" | "cargo" | "credits") => {
        const d = t[key] - base[key];
        return `<b>${t[key]}</b>${d ? ` <small style="color:${d > 0 ? "#70e7c2" : "#ffaf82"}">(${d > 0 ? "+" : ""}${d})</small>` : ""}`;
      };
      card.innerHTML = `<strong>${t === base ? "Generated" : "Refit"} · ${GENE_LABELS.hull[t.genes.hull]}</strong>
        <canvas aria-label="${t.palette.name} ${GENE_LABELS.hull[t.genes.hull]}"></canvas>
        <div>${t.frame} · ${t.beam} × ${t.bodyLen} body<br>Hull ${value("hull")} · Dodge ${value("dodge")}%</div>
        <div>${GENE_LABELS.drive[t.genes.drive]} · ${t.drive}<br>Start ${value("reserve")} energy · ${value("output")}/s</div>
        <div>${t.palette.name} · ${t.finish}<br>Cargo ${value("cargo")} · ¢${value("credits")}</div>`;
      pair.append(card);
      const canvas = card.querySelector("canvas")!;
      const sprite = opponentSprite(seed, { genes: t.genes, palette: t.palette, barrels: 1 });
      paintSprite(canvas, sprite);
    }
    const growth = root.querySelector(".growth")!;
    growth.replaceChildren();
    for (const stage of shipGrowth(seed, other.genes, other.palette)) {
      const card = document.createElement("section");
      card.innerHTML = `<strong>${stage.title}</strong><canvas aria-label="${stage.title}"></canvas><div>${stage.detail}</div>`;
      growth.append(card);
      paintSprite(card.querySelector("canvas")!, stage.sprite);
    }
  }
  input.oninput = () => draw(true);
  controls.forEach(s => s.onchange = () => draw());
  const buttons = root.querySelectorAll("button");
  buttons[0]!.onclick = () => { input.value = String((input.valueAsNumber || 0) % 2147483647 + 1); draw(true); };
  buttons[1]!.onclick = () => draw(true);
  draw(true);
}

function paintSprite(canvas: HTMLCanvasElement, sprite: ReturnType<typeof opponentSprite>) {
  canvas.width = sprite.width;
  canvas.height = sprite.height;
  const ctx = canvas.getContext("2d")!;
  sprite.data.forEach((pixel, i) => {
    if (!pixel) return;
    ctx.fillStyle = "#" + pixel;
    ctx.fillRect(sprite.width - 1 - i % sprite.width, Math.floor(i / sprite.width), 1, 1);
  });
}
