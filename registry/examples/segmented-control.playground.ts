import type { Playground } from "@/registry/examples/types";

export const RANGES = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
  { value: "year", label: "Year" },
];

export const segmentedControlPlayground: Playground = {
  knobs: [
    {
      key: "variant",
      label: "Variant",
      options: [
        { value: "track", label: "Track" },
        { value: "contrast", label: "Contrast" },
      ],
    },
    {
      key: "size",
      label: "Size",
      options: [
        { value: "sm", label: "Small" },
        { value: "md", label: "Medium" },
      ],
    },
    // Experimental: on trial, may be removed.
    {
      key: "elastic",
      label: "Elastic",
      options: [
        { value: "on", label: "On" },
        { value: "off", label: "Off" },
      ],
    },
    {
      key: "fling",
      label: "Fling",
      options: [
        { value: "on", label: "On" },
        { value: "off", label: "Off" },
      ],
    },
  ],
  defaults: { variant: "track", size: "md", elastic: "on", fling: "on" },
  code(state) {
    const props = [
      `defaultValue="week"`,
      `aria-label="Range"`,
      state.variant !== "track" && `variant="${state.variant}"`,
      state.size !== "md" && `size="${state.size}"`,
      state.elastic === "off" && `elastic={false}`,
      state.fling === "off" && `fling={false}`,
    ].filter(Boolean);

    const items = RANGES.map(
      (item) => `  <SegmentedControlItem value="${item.value}">${item.label}</SegmentedControlItem>`,
    ).join("\n");

    const open =
      props.length > 3
        ? `<SegmentedControl\n  ${props.join("\n  ")}\n>`
        : `<SegmentedControl ${props.join(" ")}>`;

    return `import { SegmentedControl, SegmentedControlItem } from "@/components/segmented-control";\n\n${open}\n${items}\n</SegmentedControl>`;
  },
};
