import { readFile } from "node:fs/promises";
import path from "node:path";
import { highlight } from "@/app/_site/highlight";
import { ExampleView } from "@/app/_site/example-view";

/**
 * A live example with its real source (registry/examples/<name>.tsx). Import paths are
 * rewritten to the ones a project gets after `shadcn add`.
 */
export async function exampleSource(name: string) {
  const file = path.join(process.cwd(), "registry/examples", `${name}.tsx`);
  const source = await readFile(file, "utf8");
  return source
    .replace(/^"use client";\n\n/, "")
    .replace(/@\/registry\/consort\/hooks\//g, "@/hooks/")
    .replace(/@\/registry\/consort\/lib\//g, "@/lib/")
    .replace(/@\/registry\/consort\/(ui|components|blocks)\//g, "@/components/")
    .trimEnd();
}

export async function ComponentExample({ name }: { name: string }) {
  const code = await exampleSource(name);
  return <ExampleView name={name} code={code} html={await highlight(code, "tsx")} />;
}
