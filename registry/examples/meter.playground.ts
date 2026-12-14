import type { Playground } from "@/registry/examples/types";

const USED: Record<string, number> = { low: 18, high: 41, full: 48 };

export const meterPlayground: Playground = {
  knobs: [
    {
      key: "usage",
      label: "Usage",
      options: [
        { value: "low", label: "Low" },
        { value: "high", label: "High" },
        { value: "full", label: "Nearly full" },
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
  defaults: { usage: "low", label: "on" },
  code(state) {
    const name = state.label === "on" ? `label="Storage"` : `aria-label="Storage"`;
    return `import { Meter } from "@/components/meter";

<Meter
  ${name}
  value={${USED[state.usage] ?? USED.low}}
  max={50}
  optimum={0}
  low={35}
  high={45}
  getAriaValueText={(_, value) => \`\${value} of 50 GB\`}
/>`;
  },
};
