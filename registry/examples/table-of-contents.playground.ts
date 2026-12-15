import type { Playground } from "@/registry/examples/types";

export const tableOfContentsPlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import { TableOfContents } from "@/components/table-of-contents";

<TableOfContents
  items={[
    { id: "brief", label: "The brief" },
    { id: "research", label: "Research" },
    { id: "interviews", label: "Interviews", level: 3 },
  ]}
/>`;
  },
};
