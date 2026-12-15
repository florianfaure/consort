import { highlight } from "@/app/_site/highlight";
import { PackageManagerTabs } from "@/app/_site/package-manager-tabs";

const RUNNERS = {
  npm: "npx consortui add",
  pnpm: "pnpm dlx consortui add",
  yarn: "yarn dlx consortui add",
  bun: "bunx consortui add",
} as const;

export async function InstallCommand({ name }: { name: string }) {
  const commands = await Promise.all(
    Object.entries(RUNNERS).map(async ([manager, runner]) => {
      const code = `${runner} ${name}`;
      return { manager, code, html: await highlight(code, "bash") };
    }),
  );
  return <PackageManagerTabs commands={commands} />;
}
