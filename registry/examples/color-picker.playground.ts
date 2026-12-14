import type { Playground } from "@/registry/examples/types";

export const colorPickerPlayground: Playground = {
  knobs: [
    {
      key: "swatches",
      label: "Swatches",
      options: [
        { value: "default", label: "Default" },
        { value: "none", label: "None" },
      ],
    },
  ],
  defaults: { swatches: "default" },
  code(state) {
    const swatches = state.swatches === "none" ? "\n  swatches={[]}" : "";
    return `import { ColorPicker } from "@/components/color-picker";

const [color, setColor] = React.useState("#3e63dd");

<ColorPicker
  aria-label="Workspace colour"
  value={color}
  onValueChange={setColor}${swatches}
/>`;
  },
};
