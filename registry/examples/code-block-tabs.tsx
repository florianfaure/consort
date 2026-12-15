"use client";

import { CodeTabs } from "@/registry/consort/components/code-block";

const RUNNERS = {
  npm: "npx shadcn@latest add",
  pnpm: "pnpm dlx shadcn@latest add",
  yarn: "yarn dlx shadcn@latest add",
  bun: "bunx --bun shadcn@latest add",
};

/** One command for each package manager. */
export default function CodeBlockTabs() {
  return (
    <CodeTabs
      className="w-full max-w-xl"
      tabs={Object.entries(RUNNERS).map(([label, runner]) => ({
        label,
        lang: "bash",
        code: `${runner} @consort/code-block`,
      }))}
    />
  );
}
