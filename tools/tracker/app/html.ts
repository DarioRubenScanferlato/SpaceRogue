import { marked } from "marked";
import { picturePath, slugOf } from "../shared/wiki";

export function escape(text: string): string {
  return text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

// Raw HTML in a file is shown as text, never run.
marked.use({ renderer: { html: ({ text }) => escape(text) } });

export const contentPages = /^docs\/content\/(?!README\.md)[\w/-]+\.md$/;

export const wikiLink = (path: string, anchor = "") => `#/wiki/${path}${anchor ? `:${anchor}` : ""}`;
export const docLink = (path: string, anchor = "") => `#/docs/${path}${anchor ? `:${anchor}` : ""}`;

/** Markdown from the file at `from`, with its relative links pointing inside the page. */
export function markdown(source: string, from: string): string {
  const template = document.createElement("template");
  template.innerHTML = marked.parse(source, { async: false });
  for (const heading of template.content.querySelectorAll("h1, h2, h3, h4")) {
    heading.id = slugOf(heading.textContent ?? "");
  }
  for (const link of template.content.querySelectorAll("a[href]")) {
    const href = link.getAttribute("href")!;
    if (/^(https?|mailto):/i.test(href)) {
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noreferrer");
      continue;
    }
    const url = new URL(href, `file:///${from}`);
    const path = url.pathname.slice(1);
    if (url.protocol !== "file:" || !path.endsWith(".md")) link.removeAttribute("href");
    else {
      const anchor = url.hash.slice(1);
      link.setAttribute("href", contentPages.test(path) ? wikiLink(path, anchor) : docLink(path, anchor));
    }
  }
  // Only pictures kept in the repository are fetched. Anything else shows as its description.
  for (const picture of template.content.querySelectorAll("img")) {
    const url = new URL(picture.getAttribute("src") ?? "", `file:///${from}`);
    const path = url.pathname.slice(1);
    if (url.protocol !== "file:" || !picturePath.test(path)) {
      picture.replaceWith(picture.alt);
      continue;
    }
    picture.setAttribute("src", `/pictures/${path}`);
    if (picture.closest("a")) continue;
    const full = document.createElement("a");
    full.href = `/pictures/${path}`;
    full.target = "_blank";
    picture.replaceWith(full);
    full.append(picture);
  }
  for (const table of template.content.querySelectorAll("table")) {
    const scroller = document.createElement("div");
    scroller.className = "scroll";
    table.replaceWith(scroller);
    scroller.append(table);
  }
  return template.innerHTML;
}
