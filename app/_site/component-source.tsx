import { readFile } from "node:fs/promises";
import path from "node:path";
import registry from "@/registry.json";
import { CodeBlock } from "@/app/_site/code-block";
import { installedPaths } from "@/app/_site/component-example";

/** The full source of a registry item, read at build time, with the paths the CLI writes. */
export async function ComponentSource({ name }: { name: string }) {
  const item = registry.items.find((entry) => entry.name === name);
  const file = item && "files" in item ? item.files?.[0] : undefined;
  if (!file) throw new Error(`No registry file for "${name}".`);
  const code = installedPaths(await readFile(path.join(process.cwd(), file.path), "utf8"));
  return <CodeBlock code={code} lang="tsx" className="[&>div:first-child]:max-h-[480px]" />;
}
