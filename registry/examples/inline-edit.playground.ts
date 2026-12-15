import type { Playground } from "@/registry/examples/types";

export const inlineEditPlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import { InlineEdit } from "@/components/inline-edit";

<h1>
  <InlineEdit
    label="Title"
    placeholder="Untitled"
    value={title}
    onValueChange={(next) => saveTitle(next)}
  />
</h1>`;
  },
};
