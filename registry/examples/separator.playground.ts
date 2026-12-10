import type { Playground } from "@/registry/examples/types";

export const separatorPlayground: Playground = {
  knobs: [
    {
      key: "orientation",
      label: "Orientation",
      options: [
        { value: "horizontal", label: "Horizontal" },
        { value: "vertical", label: "Vertical" },
      ],
    },
    {
      key: "label",
      label: "Label",
      options: [
        { value: "off", label: "Off" },
        { value: "on", label: "On" },
      ],
    },
  ],
  defaults: { orientation: "horizontal", label: "off" },
  code(state) {
    const head = `import { Separator } from "@/components/ui/separator";\n\n`;
    if (state.orientation === "vertical") return `${head}<Separator orientation="vertical" />`;
    if (state.label === "on") return `${head}<Separator>or</Separator>`;
    return `${head}<Separator />`;
  },
};
