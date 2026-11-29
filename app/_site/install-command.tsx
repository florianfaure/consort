import { highlight } from "@/app/_site/highlight";
import { PackageManagerTabs } from "@/app/_site/package-manager-tabs";

const RUNNERS = {
  npm: "npx shadcn@latest add",
  pnpm: "pnpm dlx shadcn@latest add",
  yarn: "yarn dlx shadcn@latest add",
  bun: "bunx --bun shadcn@latest add",
} as const;

export async function InstallCommand({ name }: { name: string }) {
  const commands = await Promise.all(
    Object.entries(RUNNERS).map(async ([manager, runner]) => {
      const code = `${runner} @consort/${name}`;
      return { manager, code, html: await highlight(code, "bash") };
    }),
  );
  return <PackageManagerTabs commands={commands} />;
}
