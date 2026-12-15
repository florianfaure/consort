import { KIND_LABELS, KIND_ORDER, loadIndex, type Item } from "./registry.js";

/** The text cut at a word, to fit `length`. */
function clip(text: string, length: number) {
  if (text.length <= length) return text;
  return `${text.slice(0, text.lastIndexOf(" ", length - 1))}…`;
}

/** Lines of items grouped by kind, blocks first, each with what it is for. */
export function formatList(items: Item[]) {
  const width = Math.max(...items.map((item) => item.name.length));
  const lines: string[] = [];
  for (const kind of KIND_ORDER) {
    const group = items.filter((item) => item.kind === kind);
    if (group.length === 0) continue;
    if (lines.length > 0) lines.push("");
    lines.push(KIND_LABELS[kind]);
    for (const item of group) {
      lines.push(`  ${item.name.padEnd(width)}  ${clip(item.summary ?? item.description, 96)}`);
    }
  }
  return lines.join("\n");
}

/** Prints the blocks and components the site shows, or every item with `--all`. */
export async function list(args: string[]) {
  const all = args.includes("--all");
  const items = (await loadIndex()).filter((item) => all || item.listed);
  console.log(formatList(items));
  if (!all) console.log("\nMore pieces install too: consortui list --all");
  return 0;
}
