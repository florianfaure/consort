#!/usr/bin/env node
import { add } from "./add.js";
import { list } from "./list.js";
import { mcp } from "./mcp.js";
import { SITE } from "./registry.js";
import { skill } from "./skill.js";
import { VERSION } from "./version.js";

const HELP = `consortui ${VERSION}: Consort's React blocks and components, as source.

Usage
  consortui add <names...>   Install items into this project, with their dependencies
  consortui list [--all]     Show the blocks and components (--all: every item)
  consortui mcp              Start the MCP server, for your agent's editor
  consortui skill [-g]       Install the agent skill (-g: for every project)

Examples
  npx consortui add inbox
  npx consortui add dialog toast -y

add hands its flags to the shadcn CLI: -y, --overwrite, --cwd <dir>, --path <dir>.
Docs: ${SITE}/docs/cli`;

async function main(argv: string[]) {
  const [command, ...args] = argv;
  switch (command) {
    case "add":
      return add(args);
    case "list":
    case "ls":
      return list(args);
    case "mcp":
      return mcp();
    case "skill":
      return skill(args);
    case "-v":
    case "--version":
      console.log(VERSION);
      return 0;
    case undefined:
    case "-h":
    case "--help":
    case "help":
      console.log(HELP);
      return 0;
    default:
      console.error(`Unknown command "${command}".\n\n${HELP}`);
      return 1;
  }
}

main(process.argv.slice(2)).then(
  (code) => process.exit(code),
  (error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  },
);
