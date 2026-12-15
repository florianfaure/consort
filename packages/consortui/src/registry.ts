// Where Consort lives, and what it holds. Everything is read from the site at run time, so the
// CLI and the MCP server always see the latest items without a new release of this package.

/**
 * The site. `CONSORT_URL` points elsewhere, such as a local `npm run dev` at
 * http://localhost:3000, to try unreleased items.
 */
export const SITE = (process.env.CONSORT_URL ?? "https://consort.naybe-design.workers.dev").replace(
  /\/+$/,
  "",
);

export type Kind = "block" | "component" | "primitive" | "hook" | "lib" | "theme" | "font";

export type Item = {
  name: string;
  kind: Kind;
  title: string;
  description: string;
  /** One line on what it is, from its docs page, when it has one. */
  summary: string | null;
  /** Shown on the site. Hidden items install all the same. */
  listed: boolean;
  /** Its page as Markdown, with its usage, props, notes and full source: a path on the site. */
  docs: string | null;
  /** Its page on the site: a path. */
  page: string | null;
};

/** A path on the site, as a URL. */
export const siteUrl = (path: string) => `${SITE}${path}`;

/** The URL `shadcn add` installs an item from. */
export const itemUrl = (name: string) => `${SITE}/r/${name}.json`;

export async function get(url: string) {
  const response = await fetch(url, { headers: { "user-agent": "consortui" } });
  if (!response.ok) throw new Error(`${url} answered ${response.status}.`);
  return response;
}

let cached: Promise<Item[]> | undefined;

/** Every installable item, as the site lists them. Read once per process. */
export function loadIndex(): Promise<Item[]> {
  cached ??= get(`${SITE}/r/index.json`)
    .then((response) => response.json() as Promise<{ items: Item[] }>)
    .then((index) => index.items);
  // A failed read can be tried again.
  cached.catch(() => (cached = undefined));
  return cached;
}

/** An item's Markdown page, or, for an item without one, its registry entry. */
export async function loadDocs(item: Item) {
  if (item.docs) return (await get(siteUrl(item.docs))).text();
  const entry = (await (await get(itemUrl(item.name))).json()) as {
    files?: { path: string; content?: string }[];
  };
  const files = (entry.files ?? [])
    .map((file) => `### ${file.path}\n\n\`\`\`\n${file.content?.trimEnd() ?? ""}\n\`\`\``)
    .join("\n\n");
  return `# ${item.title}\n\n> ${item.description}\n\n${files}`;
}

/** The order kinds are shown in: what you build with first. */
export const KIND_ORDER: Kind[] = [
  "block",
  "component",
  "primitive",
  "hook",
  "lib",
  "theme",
  "font",
];

export const KIND_LABELS: Record<Kind, string> = {
  block: "Blocks",
  component: "Components",
  primitive: "Primitives",
  hook: "Hooks",
  lib: "Helpers",
  theme: "Theme",
  font: "Fonts",
};

/** The closest names to one that doesn't exist, for a "did you mean". */
export function closest(name: string, items: Item[], count = 3) {
  const distance = (a: string, b: string) => {
    const row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      let previous = row[0];
      row[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const current = row[j];
        row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
        previous = current;
      }
    }
    return row[b.length];
  };
  return items
    .map((item) => ({ name: item.name, score: distance(name, item.name) }))
    .filter((candidate) => candidate.score <= Math.max(2, name.length / 3))
    .sort((a, b) => a.score - b.score)
    .slice(0, count)
    .map((candidate) => candidate.name);
}
