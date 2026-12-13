"use client";

import { Eraser, Hand, Move, PenTool, Redo, Shapes, Type, Undo } from "@neume-icons/react";
import { Toggle, ToggleGroup } from "@/registry/consort/components/toggle-group";
import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarSeparator,
} from "@/registry/consort/components/toolbar";
import type { PlaygroundState } from "@/registry/examples/types";

/** A drawing app's tool palette: one tool at a time, then undo and redo. */
export function ToolbarDemo({ state }: { state: PlaygroundState }) {
  const orientation = state.orientation as "horizontal" | "vertical";
  return (
    <Toolbar aria-label="Tools" orientation={orientation}>
      <ToggleGroup size="sm" variant="inverse" defaultValue={["move"]} aria-label="Tool">
        <Toggle value="move" icon={<Move />} label="Move" shortcut="V" />
        <Toggle value="hand" icon={<Hand />} label="Hand" shortcut="H" />
        <Toggle value="pen" icon={<PenTool />} label="Pen" shortcut="P" />
        <Toggle value="shapes" icon={<Shapes />} label="Shapes" shortcut="R" />
        <Toggle value="text" icon={<Type />} label="Text" shortcut="T" />
        <Toggle value="eraser" icon={<Eraser />} label="Eraser" shortcut="E" />
      </ToggleGroup>
      <ToolbarSeparator />
      <ToolbarGroup aria-label="History">
        <ToolbarButton icon={<Undo />} label="Undo" shortcut="⌘Z" />
        <ToolbarButton icon={<Redo />} label="Redo" shortcut="⌘⇧Z" disabled />
      </ToolbarGroup>
    </Toolbar>
  );
}
