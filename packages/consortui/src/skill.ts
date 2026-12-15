// `consortui skill`: the agent skill that teaches Claude Code (and any agent that reads skills)
// to build with Consort. It is fetched from the site, so its latest version installs without a
// new release of this package.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, relative, resolve } from "node:path";
import { get, siteUrl } from "./registry.js";

const HELP = `consortui skill [--global] [--dir <folder>]

Installs Consort's agent skill, or updates it.
  (default)        .claude/skills/consort/SKILL.md, in this project
  -g, --global     ~/.claude/skills/consort/SKILL.md, for every project
  --dir <folder>   <folder>/consort/SKILL.md, for an agent that reads skills from elsewhere`;

/** The folder that holds the skill's folder, from the flags. */
function skillsFolder(args: string[]): string | Error {
  let folder = resolve(".claude", "skills");
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "-g" || arg === "--global") folder = join(homedir(), ".claude", "skills");
    else if (arg === "--dir") {
      const value = args[++i];
      if (!value) return new Error("--dir needs a folder.");
      folder = resolve(value);
    } else if (arg.startsWith("--dir=")) folder = resolve(arg.slice("--dir=".length));
    else return new Error(`Unknown option "${arg}".`);
  }
  return folder;
}

/** A path to show: relative when it is inside the current folder, home-relative otherwise. */
function shown(path: string) {
  const inside = relative(process.cwd(), path);
  if (!inside.startsWith("..")) return inside;
  return path.startsWith(homedir()) ? `~${path.slice(homedir().length)}` : path;
}

export async function skill(args: string[]) {
  if (args.includes("-h") || args.includes("--help")) {
    console.log(HELP);
    return 0;
  }
  const folder = skillsFolder(args);
  if (folder instanceof Error) {
    console.error(`${folder.message}\n\n${HELP}`);
    return 1;
  }

  const text = await (await get(siteUrl("/skills/consort/SKILL.md"))).text();
  const file = join(folder, "consort", "SKILL.md");
  const before = existsSync(file) ? readFileSync(file, "utf8") : null;
  if (before === text) {
    console.log(`✓ ${shown(file)} is up to date.`);
    return 0;
  }
  mkdirSync(join(folder, "consort"), { recursive: true });
  writeFileSync(file, text);
  console.log(`✓ ${before === null ? "Added" : "Updated"} ${shown(file)}.`);
  if (before === null) {
    console.log(
      "Your agent uses it when it builds UI with Consort. Pair it with the MCP server, for each item's docs: consortui mcp.",
    );
  }
  return 0;
}
