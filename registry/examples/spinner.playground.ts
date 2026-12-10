import type { Playground } from "@/registry/examples/types";

export const spinnerPlayground: Playground = {
  knobs: [
    {
      key: "size",
      label: "Size",
      options: [
        { value: "16", label: "16" },
        { value: "24", label: "24" },
        { value: "32", label: "32" },
      ],
    },
  ],
  defaults: { size: "24" },
  code(state) {
    const size = state.size === "16" ? "" : ` size={${state.size}}`;
    return `import { Spinner } from "@/components/ui/spinner";

<Spinner${size} />`;
  },
};
