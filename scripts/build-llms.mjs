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

const installCommand = (name) => `\`\`\`bash\nnpx consortui add ${name}\n\`\`\``;

const componentSource = (name) => {
  const item = registry.items.find((entry) => entry.name === name);
  const file = item?.files?.[0];
  if (!file) throw new Error(`No registry file for "${name}".`);
  return `\`\`\`tsx\n${readFileSync(file.path, "utf8").trimEnd()}\n\`\`\``;
};

// Same rewrite as app/_site/component-example.tsx: the paths a project gets after `shadcn add`.
const componentExample = (name) => {
  const source = readFileSync(`registry/examples/${name}.tsx`, "utf8")
    .replace(/^"use client";\n\n/, "")
    .replace(/@\/registry\/consort\/hooks\//g, "@/hooks/")
    .replace(/@\/registry\/consort\/lib\//g, "@/lib/")
    .replace(/@\/registry\/consort\/(ui|components|blocks)\//g, "@/components/")
    .trimEnd();
  return `\`\`\`tsx\n${source}\n\`\`\``;
};

for (const doc of docs) {
  const body = readFileSync(`content/docs/${doc.slug}.mdx`, "utf8")
    // MDX-only lines (imports, exports) mean nothing to a reader of plain Markdown.
    .replace(/^(import|export) .*$/gm, "")
    // The site's MDX components become what they show, as plain Markdown.
    .replace(/<ComponentPreview name="([^"]+)" \/>/g, `Live preview: ${SITE}/docs/$1`)
    .replace(/<InstallCommand name="([^"]+)" \/>/g, (_, name) => installCommand(name))
    .replace(/<ComponentSource name="([^"]+)" \/>/g, (_, name) => componentSource(name))
    .replace(/<ComponentExample name="([^"]+)" \/>/g, (_, name) => componentExample(name))
    .trim();
  writeFileSync(
    `public/docs/${doc.slug}.md`,
    `# ${doc.title}\n\n> ${doc.description}\n\n${body}\n`,
  );
}

// Unlisted pages keep their Markdown twin, for the page's own link, but aren't advertised.
const unlisted = new Set(docs.filter((doc) => doc.unlisted).map((doc) => doc.slug));
const sections = new Map();
for (const doc of docs.filter((doc) => !doc.unlisted)) {
  sections.set(doc.section, [...(sections.get(doc.section) ?? []), doc]);
}

const items = registry.items
  .filter((item) => !unlisted.has(item.name))
  .map(
    (item) => `- [${item.title ?? item.name}](${SITE}/r/${item.name}.json): ${item.description}`,
  );

const llms = [
  "# Consort",
  "",
  `> Open-source React components with motion, polish and taste, for you and your agents. Install them as source with \`npx consortui add <name>\`, which runs the shadcn CLI with each item's address. Agents can also use the MCP server: \`npx -y consortui mcp\` (tools list_items, get_item, install_command).`,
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

// The index the consortui CLI and MCP server read: every installable item, with its kind, its
// docs and whether the site shows it. Hidden items are still installable, and agents may use them.
const KINDS = {
  "registry:block": "block",
  "registry:component": "component",
  "registry:ui": "primitive",
  "registry:hook": "hook",
  "registry:lib": "lib",
  "registry:theme": "theme",
  "registry:font": "font",
};
const docBySlug = new Map(docs.map((doc) => [doc.slug, doc]));
const index = {
  items: registry.items.map((item) => {
    const doc = docBySlug.get(item.name);
    return {
      name: item.name,
      kind: KINDS[item.type] ?? item.type,
      title: item.title ?? item.name,
      description: item.description ?? "",
      // The docs page's one line, shorter: for lists.
      summary: doc?.description ?? null,
      listed: Boolean(doc && !doc.unlisted),
      // Paths, not URLs: the CLI resolves them against the site it reads, a local one included.
      docs: doc ? `/docs/${doc.slug}.md` : null,
      page: doc ? `/docs/${doc.slug}` : null,
    };
  }),
};
writeFileSync("public/r/index.json", `${JSON.stringify(index, null, 2)}\n`);
console.log(`✓ public/llms.txt, public/r/index.json and ${docs.length} Markdown pages`);
