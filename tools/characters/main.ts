// The page for browsing talking characters (T298): npm run dev, then http://localhost:5173/tools/characters/.
// A development tool. The published build has only the game's own index.html.
import "@fontsource/ibm-plex-mono/400.css";
import {
  SIZE, character, expressions, poseAt, races, sampleText, shadesOf, talkingMouth, tints, typed, typingSpeed,
  type Character, type Expression, type Portrait, type Race,
} from "../../src/scenes/art/character";

/** Shown under the portrait grid, from the current seed's page. */
const perPage = 12;
/** How long the line stays up before it is typed again. */
const pause = 1500;

const query = new URLSearchParams(location.search);
const oneOf = <T extends string>(value: string | null, all: readonly T[]): T => all.find((item) => item === value) ?? all[0]!;
const tintNames = Object.keys(tints) as (keyof typeof tints)[];
const state = {
  seed: Math.max(0, Math.floor(Number(query.get("seed") ?? 1)) || 0),
  race: oneOf<Race>(query.get("race"), races),
  expression: oneOf<Expression>(query.get("expression"), expressions),
  tint: oneOf(query.get("tint"), tintNames),
  talking: query.get("talk") === "1",
  line: sampleText,
  since: performance.now(),
};

const element = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const seedField = element<HTMLInputElement>("seed");
const lineField = element<HTMLInputElement>("line");

let shown: Character;
let others: { who: Character; canvas: HTMLCanvasElement; last?: string }[] = [];
let lastShown = "";

function paint(canvas: HTMLCanvasElement, portrait: Portrait): void {
  const shades = shadesOf(tints[state.tint]).map((shade) => [0, 2, 4].map((at) => parseInt(shade.slice(at, at + 2), 16)));
  const image = new ImageData(SIZE, SIZE);
  portrait.levels.forEach((level, i) => image.data.set([...shades[level]!, 255], i * 4));
  canvas.getContext("2d")!.putImageData(image, 0, 0);
}

function choices<T extends string>(id: string, all: readonly T[], chosen: () => T, choose: (value: T) => void): () => void {
  const buttons = all.map((value) => {
    const button = document.createElement("button");
    button.textContent = value;
    button.onclick = () => { choose(value); refresh(); };
    element(id).append(button);
    return button;
  });
  return () => buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(all[i] === chosen())));
}
const marks = [
  choices("races", races, () => state.race, (race) => { state.race = race; state.since = performance.now(); }),
  choices("expressions", expressions, () => state.expression, (expression) => { state.expression = expression; }),
  choices("tints", tintNames, () => state.tint, (tint) => { state.tint = tint; }),
];

function refresh(): void {
  shown = character(state.seed, state.race);
  const first = state.seed - (state.seed % perPage);
  element("gallery").replaceChildren();
  others = Array.from({ length: perPage }, (_, i) => {
    const seed = first + i;
    const button = document.createElement("button");
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = SIZE;
    const label = document.createElement("span");
    label.textContent = `seed ${seed}`;
    button.append(canvas, label);
    button.setAttribute("aria-pressed", String(seed === state.seed));
    button.onclick = () => go(seed);
    element("gallery").append(button);
    return { who: seed === state.seed ? shown : character(seed, state.race), canvas };
  });
  lastShown = "";
  seedField.value = String(state.seed);
  element("traits").textContent = shown.traits.join(" · ");
  element("talk").setAttribute("aria-pressed", String(state.talking));
  marks.forEach((mark) => mark());
  const [, dim, , , bright] = shadesOf(tints[state.tint]);
  document.documentElement.style.setProperty("--tint", `#${bright}`);
  document.documentElement.style.setProperty("--dim", `#${dim}`);
  const address = new URLSearchParams({
    seed: String(state.seed), race: state.race, expression: state.expression, tint: state.tint, ...(state.talking ? { talk: "1" } : {}),
  });
  history.replaceState(null, "", `?${address}`);
}

function go(seed: number): void {
  state.seed = Math.max(0, seed);
  state.since = performance.now();
  refresh();
}
const talk = () => { state.talking = !state.talking; state.since = performance.now(); refresh(); };

element("previous").onclick = () => go(state.seed - 1);
element("next").onclick = () => go(state.seed + 1);
element("random").onclick = () => go(Math.floor(Math.random() * 100_000));
element("talk").onclick = talk;
seedField.onchange = () => go(Math.floor(Number(seedField.value)) || 0);
lineField.value = state.line;
lineField.oninput = () => { state.line = lineField.value; state.since = performance.now(); };
addEventListener("keydown", (event) => {
  if (event.target instanceof HTMLInputElement) return;
  if (event.key === "ArrowLeft") go(state.seed - 1);
  if (event.key === "ArrowRight") go(state.seed + 1);
  if (event.key === " ") { event.preventDefault(); talk(); }
});

function tick(now: number): void {
  const length = (state.line.length * 1000) / typingSpeed + pause;
  const said = (now - state.since) % length;
  const mouth = state.talking ? talkingMouth(state.line, said) : 0;
  const draw = (canvas: HTMLCanvasElement, who: Character, last: string | undefined, speaks: typeof mouth) => {
    const pose = poseAt(who, now, state.expression, speaks);
    const key = `${pose.mouth}${pose.lids}${pose.bob}`;
    if (key !== last) paint(canvas, who.draw(pose));
    return key;
  };
  lastShown = draw(element<HTMLCanvasElement>("portrait"), shown, lastShown || undefined, mouth);
  for (const other of others) other.last = draw(other.canvas, other.who, other.last, 0);
  element("typed").textContent = state.talking ? typed(state.line, said) : "";
  requestAnimationFrame(tick);
}

refresh();
requestAnimationFrame(tick);
