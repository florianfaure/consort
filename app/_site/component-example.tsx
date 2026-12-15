import { readFile } from "node:fs/promises";
import path from "node:path";
import { highlight } from "@/app/_site/highlight";
import { ExampleView } from "@/app/_site/example-view";

/**
 * Import paths as a project has them after `shadcn add`: primitives in components/ui, components
 * and blocks in components, helpers in lib, hooks in hooks. scripts/build-llms.mjs has its twin.
 */
export function installedPaths(source: string) {
  return source
    .replace(/@\/registry\/consort\/hooks\//g, "@/hooks/")
    .replace(/@\/registry\/consort\/lib\//g, "@/lib/")
    .replace(/@\/registry\/consort\/ui\//g, "@/components/ui/")
    .replace(/@\/registry\/consort\/(components|blocks)\//g, "@/components/");
}

/** A live example with its real source (registry/examples/<name>.tsx), with installed paths. */
export async function exampleSource(name: string) {
  const file = path.join(process.cwd(), "registry/examples", `${name}.tsx`);
  const source = await readFile(file, "utf8");
  return installedPaths(source.replace(/^"use client";\n\n/, "")).trimEnd();
}

export async function ComponentExample({ name }: { name: string }) {
  const code = await exampleSource(name);
  return <ExampleView name={name} code={code} html={await highlight(code, "tsx")} />;
}
