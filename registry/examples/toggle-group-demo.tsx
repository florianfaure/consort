"use client";

import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  Strikethrough,
  Underline,
} from "@neume-icons/react";
import { Toggle, ToggleGroup } from "@/registry/consort/components/toggle-group";
import type { PlaygroundState } from "@/registry/examples/types";

export function ToggleGroupDemo({ state }: { state: PlaygroundState }) {
  const size = state.size === "sm" ? "sm" : "md";
  const variant = state.variant === "inverse" ? "inverse" : "muted";
  if (state.kind === "single") {
    return (
      <ToggleGroup
        key="single"
        size={size}
        variant={variant}
        defaultValue={["left"]}
        aria-label="Alignment"
      >
        <Toggle value="left" icon={<AlignLeft />} label="Align left" />
        <Toggle value="center" icon={<AlignCenter />} label="Align center" />
        <Toggle value="right" icon={<AlignRight />} label="Align right" />
      </ToggleGroup>
    );
  }
  return (
    <ToggleGroup
      key="multiple"
      multiple
      size={size}
      variant={variant}
      defaultValue={["bold", "italic"]}
      aria-label="Text style"
    >
      <Toggle value="bold" icon={<Bold />} label="Bold" shortcut="⌘B" />
      <Toggle value="italic" icon={<Italic />} label="Italic" shortcut="⌘I" />
      <Toggle value="underline" icon={<Underline />} label="Underline" shortcut="⌘U" />
      <Toggle value="strike" icon={<Strikethrough />} label="Strikethrough" />
    </ToggleGroup>
  );
}
