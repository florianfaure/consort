"use client";

import { CodeBlock } from "@/registry/consort/components/code-block";
import type { PlaygroundState } from "@/registry/examples/types";

const CODE = `import { Button } from "@/components/ui/button";

export function Save({ pending }: { pending: boolean }) {
  // Busy, it keeps its width and says so.
  return (
    <Button loading={pending} onClick={() => save()}>
      Save changes
    </Button>
  );
}`;

export function CodeBlockDemo({ state }: { state: PlaygroundState }) {
  return (
    <CodeBlock
      code={CODE}
      lang="tsx"
      title={state.header === "none" ? undefined : "save.tsx"}
      highlightLines={[6]}
      lineNumbers={state.numbers === "on"}
      className="w-full max-w-xl"
    />
  );
}
