import type { Playground } from "@/registry/examples/types";

export const kbdPlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import { Kbd } from "@/components/ui/kbd";

<p>
  Press <Kbd>⌘</Kbd> <Kbd>K</Kbd> to search
</p>`;
  },
};
