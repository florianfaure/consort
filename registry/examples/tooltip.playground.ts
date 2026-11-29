import type { Playground } from "@/registry/examples/types";

export const tooltipPlayground: Playground = {
  knobs: [],
  defaults: {},
  code: () => `import { Tooltip } from "@/components/tooltip";

<Tooltip label="Bold" shortcut="⌘B">
  <button aria-label="Bold" aria-keyshortcuts="Meta+B">…</button>
</Tooltip>`,
};
