import type { Playground } from "@/registry/examples/types";

export const TEXT_ITEMS = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
  { value: "year", label: "Year" },
];

export const ICON_ITEMS = [
  { value: "list", label: "List", icon: "List" },
  { value: "grid", label: "Grid", icon: "Grid" },
  { value: "board", label: "Board", icon: "Kanban" },
  { value: "calendar", label: "Calendar", icon: "Calendar" },
] as const;

export const MOTION = {
  calm: { type: "spring", bounce: 0, duration: 0.35 },
  default: undefined,
  bouncy: { type: "spring", bounce: 0.4, duration: 0.6 },
} as const;

export const segmentedControlPlayground: Playground = {
  knobs: [
    {
      key: "variant",
      label: "Variant",
      options: [
        { value: "track", label: "Track" },
        { value: "ghost", label: "Ghost" },
      ],
    },
    {
      key: "size",
      label: "Size",
      options: [
        { value: "sm", label: "S" },
        { value: "md", label: "M" },
        { value: "lg", label: "L" },
      ],
    },
    {
      key: "content",
      label: "Content",
      options: [
        { value: "text", label: "Text" },
        { value: "icons", label: "Icons" },
      ],
    },
    {
      key: "motion",
      label: "Motion",
      options: [
        { value: "calm", label: "Calm" },
        { value: "default", label: "Default" },
        { value: "bouncy", label: "Bouncy" },
      ],
    },
  ],
  defaults: { variant: "track", size: "md", content: "text", motion: "default" },
  code(state) {
    const icons = state.content === "icons";
    const items = icons ? ICON_ITEMS : TEXT_ITEMS;
    const motion = MOTION[state.motion as keyof typeof MOTION];

    const props = [
      `defaultValue="${items[1].value}"`,
      `aria-label="${icons ? "View" : "Range"}"`,
      state.variant !== "track" && `variant="${state.variant}"`,
      state.size !== "md" && `size="${state.size}"`,
      motion &&
        `transition={{ type: "spring", bounce: ${motion.bounce}, duration: ${motion.duration} }}`,
    ].filter(Boolean);

    const children = items
      .map((item) =>
        "icon" in item
          ? `  <SegmentedControlItem value="${item.value}" aria-label="${item.label}">\n    <${item.icon} size={16} />\n  </SegmentedControlItem>`
          : `  <SegmentedControlItem value="${item.value}">${item.label}</SegmentedControlItem>`,
      )
      .join("\n");

    const imports = [
      `import { SegmentedControl, SegmentedControlItem } from "@/components/segmented-control";`,
      icons && `import { ${ICON_ITEMS.map((item) => item.icon).join(", ")} } from "@neume-icons/react";`,
    ].filter(Boolean);

    const open =
      props.length > 2
        ? `<SegmentedControl\n  ${props.join("\n  ")}\n>`
        : `<SegmentedControl ${props.join(" ")}>`;

    return `${imports.join("\n")}\n\n${open}\n${children}\n</SegmentedControl>`;
  },
};
