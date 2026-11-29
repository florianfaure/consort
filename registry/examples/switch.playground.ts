import type { Playground } from "@/registry/examples/types";

export const switchPlayground: Playground = {
  knobs: [
    {
      key: "size",
      label: "Size",
      options: [
        { value: "sm", label: "Small" },
        { value: "md", label: "Medium" },
      ],
    },
  ],
  defaults: { size: "md" },
  code(state) {
    const size = state.size !== "md" ? ` size="${state.size}"` : "";
    return `import { Switch } from "@/components/switch";\n\n<Switch defaultChecked${size}>Wi-Fi</Switch>`;
  },
};
