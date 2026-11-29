// Writes the agent-facing files from content/docs and registry.json:
//   public/docs/<slug>.md   the Markdown twin of every docs page
//   public/llms.txt         the index an agent reads first (https://llmstxt.org)
//
// Both are static files, so they survive `output: "export"` without route handlers.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const SITE = "https://consort.naybe-design.workers.dev";
const docs = JSON.parse(readFileSync("content/docs/docs.json", "utf8"));
const registry = JSON.parse(readFileSync("registry.json", "utf8"));

mkdirSync("public/docs", { recursive: true });

for (const doc of docs) {
  const body = readFileSync(`content/docs/${doc.slug}.mdx`, "utf8")
    // MDX-only lines (imports, exports) mean nothing to a reader of plain Markdown.
    .replace(/^(import|export) .*$/gm, "")
    .trim();
  writeFileSync(
    `public/docs/${doc.slug}.md`,
    `# ${doc.title}\n\n> ${doc.description}\n\n${body}\n`,
  );
}

const sections = new Map();
for (const doc of docs) {
  sections.set(doc.section, [...(sections.get(doc.section) ?? []), doc]);
}

const items = registry.items.map(
  (item) => `- [${item.title ?? item.name}](${SITE}/r/${item.name}.json): ${item.description}`,
);

const llms = [
  "# Consort",
  "",
  `> Open-source React components with motion, polish and taste, for you and your agents. Install them as source with the shadcn CLI: register \`"@consort": "${SITE}/r/{name}.json"\` in components.json, then run \`npx shadcn@latest add @consort/<name>\`.`,
  "",
  "Components are React 19 + Tailwind CSS v4, framework-agnostic, and read `--consort-*` CSS variables that fall back to shadcn/ui variables when present. Icons come from Neume (https://neume.dev).",
  "",
  ...[...sections.entries()].flatMap(([title, list]) => [
    `## ${title}`,
    "",
    ...list.map((doc) => `- [${doc.title}](${SITE}/docs/${doc.slug}.md): ${doc.description}`),
    "",
  ]),
  "## Registry",
  "",
  ...items,
  "",
].join("\n");

writeFileSync("public/llms.txt", llms);
console.log(`✓ public/llms.txt and ${docs.length} Markdown pages`);
