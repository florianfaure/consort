import type { Playground } from "@/registry/examples/types";

export const toolbarPlayground: Playground = {
  knobs: [
    {
      key: "orientation",
      label: "Orientation",
      options: [
        { value: "horizontal", label: "Horizontal" },
        { value: "vertical", label: "Vertical" },
      ],
    },
  ],
  defaults: { orientation: "horizontal" },
  code(state) {
    const vertical = state.orientation === "vertical";
    const orientation = vertical ? ` orientation="vertical"` : "";
    return `import { Hand, Move, PenTool, Redo, Undo } from "@neume-icons/react";
import { Toggle, ToggleGroup } from "@/components/toggle-group";
import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarSeparator,
} from "@/components/toolbar";

<Toolbar aria-label="Tools"${orientation}>
  <ToggleGroup
    size="sm"
    variant="inverse"
    defaultValue={["move"]}
    aria-label="Tool"
  >
    <Toggle value="move" icon={<Move />} label="Move" shortcut="V" />
    <Toggle value="hand" icon={<Hand />} label="Hand" shortcut="H" />
    <Toggle value="pen" icon={<PenTool />} label="Pen" shortcut="P" />
  </ToggleGroup>
  <ToolbarSeparator />
  <ToolbarGroup aria-label="History">
    <ToolbarButton icon={<Undo />} label="Undo" shortcut="⌘Z" />
    <ToolbarButton icon={<Redo />} label="Redo" shortcut="⌘⇧Z" disabled />
  </ToolbarGroup>
</Toolbar>`;
  },
};
