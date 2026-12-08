import type { Playground } from "@/registry/examples/types";

export const sliderPlayground: Playground = {
  knobs: [
    {
      key: "kind",
      label: "Kind",
      options: [
        { value: "single", label: "Single" },
        { value: "range", label: "Range" },
      ],
    },
    {
      key: "step",
      label: "Step",
      options: [
        { value: "1", label: "1" },
        { value: "10", label: "10" },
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
    {
      key: "state",
      label: "State",
      options: [
        { value: "default", label: "Default" },
        { value: "disabled", label: "Disabled" },
      ],
    },
  ],
  defaults: { kind: "single", step: "1", label: "on", state: "default" },
  code(state) {
    const range = state.kind === "range";
    const props = [
      `${state.label === "on" ? "label" : "aria-label"}="${range ? "Range" : "Volume"}"`,
      `defaultValue={${range ? "[20, 70]" : "40"}}`,
      state.step === "10" ? `step={10}` : null,
      state.state === "disabled" ? `disabled` : null,
    ].filter(Boolean);
    return `import { Slider } from "@/components/slider";

<Slider
  ${props.join("\n  ")}
/>`;
  },
};
