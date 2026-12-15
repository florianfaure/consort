import type { Playground } from "@/registry/examples/types";

export const tourPlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import { Tour } from "@/components/tour";

<Tour
  open={open}
  onOpenChange={setOpen}
  steps={[
    { title: "Welcome", description: "A quick look around." },
    { target: searchRef, title: "Find anything", description: "Search every note." },
    { target: "#new-note", side: "left", title: "Start a note" },
  ]}
/>`;
  },
};
