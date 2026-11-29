import "server-only";
import { createHighlighter, type Highlighter } from "shiki";

const LANGS = ["tsx", "ts", "bash", "json", "css"] as const;
export type Lang = (typeof LANGS)[number];

let highlighter: Promise<Highlighter> | null = null;

/** Highlights code at build time, with light and dark colours as CSS variables (see globals.css). */
export async function highlight(code: string, lang: string = "tsx") {
  highlighter ??= createHighlighter({ themes: ["vitesse-light", "vitesse-dark"], langs: [...LANGS] });
  const instance = await highlighter;
  return instance.codeToHtml(code.trimEnd(), {
    lang: (LANGS as readonly string[]).includes(lang) ? lang : "text",
    themes: { light: "vitesse-light", dark: "vitesse-dark" },
    defaultColor: false,
  });
}
