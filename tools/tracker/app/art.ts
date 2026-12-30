import { mute, type Pixels } from "../../../src/scenes/art/pixels";
import { drawingFor } from "../shared/art";

const images = new Map<() => Pixels, string>();

function source(draw: () => Pixels): string {
  const cached = images.get(draw);
  if (cached) return cached;
  const sprite = draw();
  const canvas = document.createElement("canvas");
  canvas.width = sprite.width;
  canvas.height = sprite.height;
  const context = canvas.getContext("2d")!;
  const image = context.createImageData(sprite.width, sprite.height);
  sprite.data.forEach((colour, i) => {
    if (colour) image.data.set([...mute(colour), 255], i * 4);
  });
  context.putImageData(image, 0, 0);
  const url = canvas.toDataURL();
  images.set(draw, url);
  return url;
}

function enlarge(image: HTMLImageElement) {
  const dialog = document.createElement("dialog");
  dialog.className = "art-preview";
  dialog.setAttribute("aria-label", image.alt);
  const close = document.createElement("button");
  close.textContent = "Close";
  close.onclick = () => dialog.close();
  const full = image.cloneNode() as HTMLImageElement;
  full.width = image.naturalWidth * (image.naturalWidth <= 96 ? 6 : 3);
  dialog.append(full, image.alt, close);
  dialog.onclose = () => dialog.remove();
  document.body.append(dialog);
  dialog.showModal();
}

export function illustrateWiki(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>("[data-catalogue]");
  if (!page) return;
  const path = page.dataset.catalogue!;
  const selector = path.endsWith("/starting-modules.md") ? "tbody td:first-child" : "article > h2";
  for (const target of page.querySelectorAll<HTMLElement>(`[data-illustration], ${selector}`)) {
    const name = target.dataset.illustration ?? target.textContent.trim();
    const draw = drawingFor(target.dataset.source ?? path, name);
    if (!draw) continue;
    const button = document.createElement("button");
    button.className = "art-thumb";
    button.type = "button";
    button.setAttribute("aria-label", "Enlarge " + name);
    const image = new Image();
    image.alt = name;
    image.src = source(draw);
    button.append(image);
    button.onclick = () => enlarge(image);
    target.prepend(button);
  }
}
