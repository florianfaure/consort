import { spawn } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { closest, itemUrl, loadIndex } from "./registry.js";

/** One "no" per file shadcn may ask to overwrite, more than any install has. */
const NO_TO_EVERY_OVERWRITE = "n\n".repeat(256);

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

/** The folder shadcn installs into: `--cwd`, or the current one. */
function targetFolder(flags: string[]) {
  const inline = flags.find((flag) => flag.startsWith("--cwd="));
  if (inline) return resolve(inline.slice("--cwd=".length));
  const at = flags.findIndex((flag) => flag === "-c" || flag === "--cwd");
  return resolve(at === -1 ? "." : (flags[at + 1] ?? "."));
}

/** The project's own `cn`, where its `utils` alias says: at the root, or in `src/`. */
function utilsFiles(cwd: string) {
  let alias = "@/lib/utils";
  try {
    const config = JSON.parse(readFileSync(join(cwd, "components.json"), "utf8"));
    alias = config.aliases?.utils ?? alias;
  } catch {
    // No components.json yet, or one shadcn will complain about: the usual place.
  }
  const path = alias.replace(/^[@~#]?\//, "");
  return ["", "src"]
    .flatMap((root) => ["ts", "tsx", "js", "jsx"].map((end) => join(cwd, root, `${path}.${end}`)))
    .filter((file) => existsSync(file));
}

/**
 * Remembers the project's own `cn`, and returns what puts it back. Every item depends on `utils`,
 * so `add dialog --overwrite`, meant for the dialog, would replace it too: a project that taught
 * its `cn` a text scale would lose it without a word.
 */
function keepUtils(cwd: string) {
  const before = utilsFiles(cwd).map((file) => [file, readFileSync(file)] as const);
  return () => {
    for (const [file, content] of before) {
      if (existsSync(file) && readFileSync(file).equals(content)) continue;
      writeFileSync(file, content);
      console.log(`Kept your own ${relative(cwd, file)}.`);
    }
  };
}

/** The command `consortui add` runs: the shadcn CLI, given each item's full URL. */
export function shadcnCommand(names: string[], flags: string[], userAgent?: string) {
  const [bin, ...pre] = runner(userAgent);
  return [bin, [...pre, "shadcn@latest", "add", ...names.map(itemUrl), ...flags]] as const;
}

/**
 * Installs items as source, through the shadcn CLI: no registry to declare first, since each
 * item is given by its URL, and its Consort dependencies by theirs. Flags go to shadcn as they
 * are: `-y`, `--overwrite`, `--cwd <dir>`, `--path <dir>`. `--overwrite` spares the project's own
 * `cn`, unless `utils` is one of the items named.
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
  const overwrite = flags.includes("--overwrite") || flags.includes("-o");
  const unattended = !process.stdin.isTTY && !overwrite;
  const restoreUtils =
    overwrite && !names.includes("utils") ? keepUtils(targetFolder(flags)) : () => {};
  return new Promise<number>((done) => {
    const child = spawn(bin, commandArgs, {
      stdio: [unattended ? "pipe" : "inherit", "inherit", "inherit"],
      // On Windows, npx and its kin are .cmd scripts that only a shell runs.
      shell: process.platform === "win32",
    });
    // Without a terminal (an agent, CI), shadcn still asks before overwriting a file the project
    // already has, such as its own `lib/utils.ts`, and `-y` doesn't answer it: with no input it
    // quits there, exit code 0, having installed nothing. Answer each of those questions "no", so
    // the project's files stay as they are and the rest installs. `--overwrite` skips them.
    if (unattended && child.stdin) {
      child.stdin.on("error", () => {});
      child.stdin.end(NO_TO_EVERY_OVERWRITE);
    }
    child.on("error", (error) => {
      console.error(`Couldn't run ${bin}: ${error.message}`);
      done(1);
    });
    child.on("exit", (code) => {
      restoreUtils();
      done(code ?? 1);
    });
  });
}
