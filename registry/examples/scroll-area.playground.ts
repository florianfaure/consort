import type { Playground } from "@/registry/examples/types";

export const scrollAreaPlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import { ScrollArea } from "@/components/scroll-area";

<ScrollArea className="h-72 w-56 rounded-consort-lg border border-consort-border">
  <div className="p-4">{/* … */}</div>
</ScrollArea>`;
  },
};
