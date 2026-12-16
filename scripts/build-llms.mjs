// Writes the agent-facing files from content/docs and registry.json:
//   public/docs/<slug>.md   the Markdown twin of every docs page
//   public/llms.txt         the index an agent reads first (https://llmstxt.org)
//
// Both are static files, so they survive `output: "export"` without route handlers.

import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const SITE = "https://consort.naybe-design.workers.dev";
const docs = JSON.parse(readFileSync("content/docs/docs.json", "utf8"));
const registry = JSON.parse(readFileSync("registry.json", "utf8"));

// Afresh each time, so a page that is gone leaves no Markdown twin behind.
rmSync("public/docs", { recursive: true, force: true });
mkdirSync("public/docs", { recursive: true });

const installCommand = (name) => `\`\`\`bash\nnpx consortui add ${name}\n\`\`\``;

// Twin of installedPaths in app/_site/component-example.tsx: the paths a project gets after
// `shadcn add`, with primitives in components/ui.
const installedPaths = (source) =>
  source
    .replace(/@\/registry\/consort\/hooks\//g, "@/hooks/")
    .replace(/@\/registry\/consort\/lib\//g, "@/lib/")
    .replace(/@\/registry\/consort\/ui\//g, "@/components/ui/")
    .replace(/@\/registry\/consort\/(components|blocks)\//g, "@/components/");

const componentSource = (name) => {
  const item = registry.items.find((entry) => entry.name === name);
  const file = item?.files?.[0];
  if (!file) throw new Error(`No registry file for "${name}".`);
  return `\`\`\`tsx\n${installedPaths(readFileSync(file.path, "utf8")).trimEnd()}\n\`\`\``;
};

const componentExample = (name) => {
  const source = readFileSync(`registry/examples/${name}.tsx`, "utf8").replace(
    /^"use client";\n\n/,
    "",
  );
  return `\`\`\`tsx\n${installedPaths(source).trimEnd()}\n\`\`\``;
};

// MDX-only lines (imports, exports) mean nothing to a reader of plain Markdown. Those inside a
// code block are the example's own, and stay.
const withoutModuleLines = (mdx) => {
  let fenced = false;
  return mdx
    .split("\n")
    .filter((line) => {
      if (line.startsWith("```")) fenced = !fenced;
      return fenced || !/^(import|export) /.test(line);
    })
    .join("\n");
};

for (const doc of docs) {
  const body = withoutModuleLines(readFileSync(`content/docs/${doc.slug}.mdx`, "utf8"))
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
  `> Open-source React components with motion, polish and taste, for you and your agents. Install them as source with \`npx consortui add <name>\`, which runs the shadcn CLI with each item's address. Agents can also use the MCP server: \`npx -y consortui mcp\` (tools list_items, get_item, install_command), and the skill: \`npx consortui skill\`, or ${SITE}/skills/consort/SKILL.md.`,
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

// The agent skill, served as it is in skills/: `consortui skill` installs it from here.
mkdirSync("public/skills/consort", { recursive: true });
writeFileSync("public/skills/consort/SKILL.md", readFileSync("skills/consort/SKILL.md"));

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
    const own = docBySlug.get(item.name);
    // An item without a page of its own can name the page that documents it (`meta.docs`): the
    // theme and its font are on Theming.
    const doc = own ?? docBySlug.get(item.meta?.docs);
    return {
      name: item.name,
      kind: item.meta?.kind ?? KINDS[item.type] ?? item.type,
      title: item.title ?? item.name,
      description: item.description ?? "",
      // The docs page's one line, shorter: for lists.
      summary: doc?.description ?? null,
      listed: Boolean(own && !own.unlisted),
      // Paths, not URLs: the CLI resolves them against the site it reads, a local one included.
      docs: doc ? `/docs/${doc.slug}.md` : null,
      page: doc ? `/docs/${doc.slug}` : null,
    };
  }),
};
writeFileSync("public/r/index.json", `${JSON.stringify(index, null, 2)}\n`);
console.log(`✓ public/llms.txt, public/r/index.json, the skill and ${docs.length} Markdown pages`);
