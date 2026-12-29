import { grow, routes } from "./shipGrowth";
import { GENE_LABELS, genesFromSeed, HullRng } from "../../src/game/hull";
import { PALETTES } from "../../src/scenes/art/shipPalettes";

const main = document.querySelector("main")!;
const examples = [6213, 1420, 1280, 35, 25, 38];
const notes = [
  "Swept wings house larger drives. Evasion competes with the guns for power.",
  "The wing rails leave space for a spinal cannon. Firing everything needs more energy.",
  "Deeper holds add cargo space. Reinforcing the rim costs a refit.",
  "An armoured ring protects the core at the expense of space for guns.",
  "Twin flight decks can launch more drones. Each launch spends a drone unit.",
  "Forward canards carry sensors. Extra steering jets burn fuel to evade shots.",
];
const labels = ["Launch", "Act II", "Act III"];
const seedInput = document.querySelector<HTMLInputElement>("#seed")!;
const form = document.querySelector("form")!;
let seeds = [...examples];
let paths = routes.map((_, i) => i);
let batch = 0;

function row(seed: number, route: number, i: number) {
  const section = document.createElement("section");
  const g = genesFromSeed(seed);
  section.innerHTML =
    '<header><select aria-label="Refit path ' +
    (i + 1) +
    '">' +
    routes.map((name) => "<option>" + name + "</option>").join("") +
    "</select><span>" +
    GENE_LABELS.hull[g.hull] +
    " · " +
    PALETTES[seed % PALETTES.length]!.name +
    "</span><small>#" +
    seed +
    "</small></header><article></article><p>" +
    notes[route] +
    "</p>";
  const select = section.querySelector("select")!;
  select.selectedIndex = route;
  select.onchange = () => {
    paths[i] = select.selectedIndex;
    section.replaceWith(row(seed, select.selectedIndex, i));
    main.querySelectorAll("select")[i]!.focus({ preventScroll: true });
  };
  for (let t = 0; t < 3; t++) {
    const { width, height, pixels } = grow(seed, t, route);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d")!;
    pixels.forEach((v, j) => {
      if (v) {
        ctx.fillStyle = v;
        ctx.fillRect(j % width, Math.floor(j / width), 1, 1);
      }
    });
    const frame = document.createElement("button");
    frame.setAttribute("aria-label", "Enlarge " + routes[route] + " " + labels[t]);
    frame.append(canvas, labels[t]!);
    frame.onclick = () => {
      const wasLarge = frame.classList.contains("large");
      section.querySelector(".large")?.classList.remove("large");
      if (!wasLarge) frame.classList.add("large");
    };
    section.querySelector("article")!.append(frame);
  }
  return section;
}
function draw() {
  main.replaceChildren(...seeds.map((seed, i) => row(seed, paths[i]!, i)));
}
form.onsubmit = (event) => {
  event.preventDefault();
  seeds = examples.map(() => seedInput.valueAsNumber);
  paths = routes.map((_, i) => i);
  draw();
};
document.querySelector<HTMLButtonElement>("#next")!.onclick = () => {
  const rng = new HullRng(244 + batch++);
  seeds = examples.map(() => rng.int(1, 99999));
  seedInput.value = String(seeds[0]);
  draw();
};
form.onreset = () => {
  batch = 0;
  seeds = [...examples];
  paths = routes.map((_, i) => i);
  draw();
};
draw();
