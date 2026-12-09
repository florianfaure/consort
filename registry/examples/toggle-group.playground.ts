import type { Playground } from "@/registry/examples/types";

export const toggleGroupPlayground: Playground = {
  knobs: [
    {
      key: "kind",
      label: "Pressed",
      options: [
        { value: "multiple", label: "Several" },
        { value: "single", label: "One" },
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
    {
      key: "variant",
      label: "Variant",
      options: [
        { value: "muted", label: "Muted" },
        { value: "inverse", label: "Inverse" },
      ],
    },
  ],
  defaults: { kind: "multiple", size: "md", variant: "muted" },
  code(state) {
    const extra = [
      state.size === "sm" ? `size="sm"` : null,
      state.variant === "inverse" ? `variant="inverse"` : null,
    ].filter(Boolean);
    const attrs = extra.length ? ` ${extra.join(" ")}` : "";
    if (state.kind === "single") {
      return `import { Toggle, ToggleGroup } from "@/components/toggle-group";

<ToggleGroup${attrs} defaultValue={["left"]} aria-label="Alignment">
  <Toggle value="left" icon={<AlignLeft />} label="Align left" />
  <Toggle value="center" icon={<AlignCenter />} label="Align center" />
  <Toggle value="right" icon={<AlignRight />} label="Align right" />
</ToggleGroup>`;
    }
    return `import { Toggle, ToggleGroup } from "@/components/toggle-group";

<ToggleGroup multiple${attrs} defaultValue={["bold", "italic"]} aria-label="Text style">
  <Toggle value="bold" icon={<Bold />} label="Bold" shortcut="⌘B" />
  <Toggle value="italic" icon={<Italic />} label="Italic" shortcut="⌘I" />
  <Toggle value="underline" icon={<Underline />} label="Underline" shortcut="⌘U" />
  <Toggle value="strike" icon={<Strikethrough />} label="Strikethrough" />
</ToggleGroup>`;
  },
};
