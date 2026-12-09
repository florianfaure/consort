import type { Playground } from "@/registry/examples/types";

export const datePickerPlayground: Playground = {
  knobs: [
    {
      key: "mode",
      label: "Mode",
      options: [
        { value: "single", label: "Single" },
        { value: "range", label: "Range" },
      ],
    },
    {
      key: "size",
      label: "Size",
      options: [
        { value: "md", label: "Medium" },
        { value: "sm", label: "Small" },
      ],
    },
  ],
  defaults: { mode: "single", size: "md" },
  code(state) {
    const range = state.mode === "range";
    const name = range ? "DateRangePicker" : "DatePicker";
    const label = range ? "trip-label" : "due-label";
    const props = [`aria-labelledby="${label}"`, state.size === "sm" ? `size="sm"` : null].filter(
      Boolean,
    );
    return `import { ${name} } from "@/components/date-picker";

<span id="${label}">${range ? "Trip" : "Due date"}</span>
<${name} ${props.join(" ")} />`;
  },
};
