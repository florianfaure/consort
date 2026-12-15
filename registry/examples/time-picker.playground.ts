import type { Playground } from "@/registry/examples/types";

export const timePickerPlayground: Playground = {
  knobs: [
    {
      key: "clock",
      label: "Clock",
      options: [
        { value: "12", label: "12-hour" },
        { value: "24", label: "24-hour" },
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
  defaults: { clock: "12", size: "md" },
  code(state) {
    const props = [
      `aria-labelledby="start-label"`,
      `defaultValue="09:30"`,
      state.clock === "24" ? `locale="en-GB"` : null,
      state.size === "sm" ? `size="sm"` : null,
    ].filter(Boolean);
    return `import { TimePicker } from "@/components/time-picker";

<span id="start-label">Start time</span>
<TimePicker ${props.join(" ")} />`;
  },
};
