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
  ],
  defaults: { variant: "track", size: "md" },
  code(state) {
    const props = [
      `defaultValue="week"`,
      `aria-label="Range"`,
      state.variant !== "track" && `variant="${state.variant}"`,
      state.size !== "md" && `size="${state.size}"`,
    ].filter(Boolean);

    const items = RANGES.map(
      (item) => `  <SegmentedControlItem value="${item.value}">${item.label}</SegmentedControlItem>`,
    ).join("\n");

    return `import { SegmentedControl, SegmentedControlItem } from "@/components/segmented-control";\n\n<SegmentedControl ${props.join(" ")}>\n${items}\n</SegmentedControl>`;
  },
};
