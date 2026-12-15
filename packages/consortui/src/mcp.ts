import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { formatList } from "./list.js";
import { closest, itemUrl, loadDocs, loadIndex, SITE } from "./registry.js";
import { VERSION } from "./version.js";

const INSTRUCTIONS = `Consort is a library of React 19 + Tailwind CSS v4 blocks and components, installed as source files into the project (shadcn-compatible). They come with motion, sounds and accessibility built in.

When building UI with Consort:
- Start from a block when one matches the screen (an inbox, a sign-in, pricing, settings, an assistant), then adapt its words and data in place.
- Otherwise compose components; prefer an existing one over styling a part by hand (a button is the Button, a menu is the Dropdown Menu, a person is the Avatar).
- Read an item with get_item before using it: its page has the props, the keyboard behaviour and notes for AI.
- Install with the command install_command gives: it brings each item's dependencies and the theme.
- Components read --consort-* CSS variables through Tailwind utilities (bg-consort-bg, text-consort-fg-muted…). Use those, not raw colours.`;

const text = (value: string) => ({ content: [{ type: "text" as const, text: value }] });

/** The server, with its tools: list what exists, read one item, get the command to install. */
export function createServer() {
  const server = new McpServer(
    { name: "consort", title: "Consort", version: VERSION },
    { instructions: INSTRUCTIONS },
  );

  server.registerTool(
    "list_items",
    {
      title: "List Consort items",
      description:
        "Lists Consort's blocks, components, primitives, hooks and helpers, each with what it is for. Filter by kind, or by words in its name and description.",
      inputSchema: {
        kind: z
          .enum(["block", "component", "primitive", "hook", "lib"])
          .optional()
          .describe("Only this kind. Blocks are whole screens or sections; the rest build them."),
        query: z
          .string()
          .optional()
          .describe("Words to look for, such as 'date', 'menu' or 'upload'."),
      },
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    async ({ kind, query }) => {
      const words = query?.toLowerCase().split(/\s+/).filter(Boolean) ?? [];
      const items = (await loadIndex()).filter((item) => {
        if (item.kind === "theme" || item.kind === "font") return false;
        if (kind && item.kind !== kind) return false;
        const haystack = `${item.name} ${item.title} ${item.description}`.toLowerCase();
        return words.every((word) => haystack.includes(word));
      });
      if (items.length === 0) return text("Nothing matches. Try other words, or no filter.");
      return text(`${formatList(items)}\n\nRead one with get_item before using it.`);
    },
  );

  server.registerTool(
    "get_item",
    {
      title: "Read a Consort item",
      description:
        "Reads one Consort item: what it does, how to install it, its usage and props, its keyboard and motion behaviour, notes for AI, and its full source.",
      inputSchema: {
        name: z.string().describe("The item's name, as list_items gives it: 'inbox', 'dialog'."),
      },
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    async ({ name }) => {
      const items = await loadIndex();
      const item = items.find((entry) => entry.name === name);
      if (!item) {
        const near = closest(name, items);
        return {
          ...text(
            `Consort has no "${name}".${near.length ? ` Did you mean ${near.join(", ")}?` : ""} List them with list_items.`,
          ),
          isError: true,
        };
      }
      const docs = await loadDocs(item);
      // Its page already links its live preview.
      return text(`Install: npx consortui add ${item.name}\n\n${docs}`);
    },
  );

  server.registerTool(
    "install_command",
    {
      title: "Get the install command",
      description:
        "Gives the shell command that installs Consort items as source into the project, with their dependencies and the theme. Run it from the project's root.",
      inputSchema: {
        names: z.array(z.string()).min(1).describe("The items to install: ['inbox', 'toast']."),
        packageManager: z
          .enum(["npm", "pnpm", "yarn", "bun"])
          .optional()
          .describe("The project's package manager. npm by default."),
      },
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    async ({ names, packageManager = "npm" }) => {
      const items = await loadIndex();
      const unknown = names.filter((name) => !items.some((item) => item.name === name));
      if (unknown.length > 0) {
        return {
          ...text(`Unknown items: ${unknown.join(", ")}. List them with list_items.`),
          isError: true,
        };
      }
      const run = { npm: "npx", pnpm: "pnpm dlx", yarn: "yarn dlx", bun: "bunx" }[packageManager];
      const list = names.join(" ");
      return text(
        [
          `${run} consortui add ${list}`,
          "",
          "Add -y to skip the questions. Without consortui, the same with the shadcn CLI:",
          `${run} shadcn@latest add ${names.map(itemUrl).join(" ")}`,
          "",
          `The project needs React 19 and Tailwind CSS v4. Setup: ${SITE}/docs/installation`,
        ].join("\n"),
      );
    },
  );

  return server;
}

/** Serves over stdio, as MCP clients start it: `npx consortui mcp`. */
export async function mcp() {
  const server = createServer();
  await server.connect(new StdioServerTransport());
  // Stays up until the client closes the pipe.
  return new Promise<number>(() => {});
}
