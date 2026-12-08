import type { Playground } from "@/registry/examples/types";

export const progressPlayground: Playground = {
  knobs: [
    {
      key: "state",
      label: "State",
      options: [
        { value: "determinate", label: "Determinate" },
        { value: "indeterminate", label: "Indeterminate" },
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
  defaults: { state: "determinate", label: "on" },
  code(state) {
    const props = [
      state.label === "on" ? `label="Uploading 24 photos"` : `aria-label="Uploading 24 photos"`,
      state.state === "indeterminate" ? `value={null}` : `value={progress}`,
    ].filter(Boolean);
    return `import { Progress } from "@/components/progress";

<Progress ${props.join(" ")} />`;
  },
};
