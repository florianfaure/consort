import type { Playground } from "@/registry/examples/types";

export const tagInputPlayground: Playground = {
  knobs: [
    {
      key: "size",
      label: "Size",
      options: [
        { value: "md", label: "Medium" },
        { value: "sm", label: "Small" },
      ],
    },
    {
      key: "state",
      label: "State",
      options: [
        { value: "default", label: "Default" },
        { value: "disabled", label: "Disabled" },
      ],
    },
  ],
  defaults: { size: "md", state: "default" },
  code(state) {
    return `import { TagInput } from "@/components/tag-input";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";

<Field${state.state === "disabled" ? " disabled" : ""}>
  <FieldLabel>Topics</FieldLabel>
  <TagInput${state.size === "sm" ? ' size="sm"' : ""}
    defaultValue={["Design", "Motion", "React"]}
    placeholder="Add a topic"
  />
  <FieldDescription>Press Enter or type a comma to add one.</FieldDescription>
</Field>`;
  },
};
