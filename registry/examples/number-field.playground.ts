import type { Playground } from "@/registry/examples/types";

export const numberFieldPlayground: Playground = {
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
      key: "label",
      label: "Label",
      options: [
        { value: "on", label: "On" },
        { value: "off", label: "Off" },
      ],
    },
  ],
  defaults: { size: "md", label: "on" },
  code(state) {
    const props = [
      state.size === "sm" ? `size="sm"` : null,
      state.label === "off" ? `aria-label="Quantity"` : `label="Quantity"`,
      `defaultValue={8}`,
      `min={0}`,
      `max={999}`,
    ].filter(Boolean);
    return `import { NumberField } from "@/components/number-field";

<NumberField ${props.join(" ")} />`;
  },
};
