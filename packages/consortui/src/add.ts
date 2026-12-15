import { spawn } from "node:child_process";
import { closest, itemUrl, loadIndex } from "./registry.js";

/** Flags of `shadcn add` that take a value: the token after them is not an item. */
const WITH_VALUE = new Set(["-c", "--cwd", "-p", "--path"]);

/**
 * How to run a package's binary with the package manager that ran this one: `pnpm dlx`,
 * `yarn dlx`, `bunx`, or `npx`.
 */
export function runner(userAgent = process.env.npm_config_user_agent ?? "") {
  if (userAgent.startsWith("pnpm")) return ["pnpm", "dlx"];
  if (userAgent.startsWith("yarn")) return ["yarn", "dlx"];
  if (userAgent.startsWith("bun")) return ["bunx", "--bun"];
  return ["npx", "--yes"];
}

/** The items named, apart from the flags meant for shadcn. */
export function splitArguments(args: string[]) {
  const names: string[] = [];
  const flags: string[] = [];
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (arg.startsWith("-")) {
      flags.push(arg);
      if (WITH_VALUE.has(arg) && args[index + 1] !== undefined) flags.push(args[++index]);
    } else names.push(arg);
  }
  return { names, flags };
}

/** The command `consortui add` runs: the shadcn CLI, given each item's full URL. */
export function shadcnCommand(names: string[], flags: string[], userAgent?: string) {
  const [bin, ...pre] = runner(userAgent);
  return [bin, [...pre, "shadcn@latest", "add", ...names.map(itemUrl), ...flags]] as const;
}

/**
 * Installs items as source, through the shadcn CLI: no registry to declare first, since each
 * item is given by its URL, and its Consort dependencies by theirs. Flags go to shadcn as they
 * are: `-y`, `--overwrite`, `--cwd <dir>`, `--path <dir>`.
 */
export async function add(args: string[]) {
  const { names, flags } = splitArguments(args);
  if (names.length === 0) {
    console.error("Name what to add: consortui add inbox sign-in");
    return 1;
  }

  // Unknown names stop here, with a suggestion, rather than as a 404 inside shadcn.
  const items = await loadIndex().catch(() => null);
  if (items) {
    const unknown = names.filter((name) => !items.some((item) => item.name === name));
    if (unknown.length > 0) {
      for (const name of unknown) {
        const near = closest(name, items);
        console.error(
          `Consort has no "${name}".${near.length ? ` Did you mean ${near.join(", ")}?` : ""}`,
        );
      }
      console.error("See every item with: consortui list --all");
      return 1;
    }
  }

  const [bin, commandArgs] = shadcnCommand(names, flags);
  return new Promise<number>((resolve) => {
    const child = spawn(bin, commandArgs, {
      stdio: "inherit",
      // On Windows, npx and its kin are .cmd scripts that only a shell runs.
      shell: process.platform === "win32",
    });
    child.on("error", (error) => {
      console.error(`Couldn't run ${bin}: ${error.message}`);
      resolve(1);
    });
    child.on("exit", (code) => resolve(code ?? 1));
  });
}
