"use client";

import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Code,
  Italic,
  Link,
  ListOrdered,
  Quote,
  Underline,
} from "@neume-icons/react";
import { Toggle, ToggleGroup } from "@/registry/consort/components/toggle-group";
import { Separator } from "@/registry/consort/ui/separator";

/**
 * An editor's toolbar: groups of toggles parted by thin lines, in a frame. Text styles take
 * several at once, the alignment one at a time, and the block toggles stand alone.
 */
export default function ToggleGroupToolbar() {
  return (
    <div
      role="toolbar"
      aria-label="Formatting"
      className="flex max-w-full flex-wrap items-center gap-1 rounded-consort-lg border border-consort-border p-1"
    >
      <ToggleGroup multiple size="sm" defaultValue={["bold"]} aria-label="Text style">
        <Toggle value="bold" icon={<Bold />} label="Bold" shortcut="⌘B" />
        <Toggle value="italic" icon={<Italic />} label="Italic" shortcut="⌘I" />
        <Toggle value="underline" icon={<Underline />} label="Underline" shortcut="⌘U" />
        <Toggle value="code" icon={<Code />} label="Code" shortcut="⌘E" />
      </ToggleGroup>
      <Separator orientation="vertical" className="mx-0.5 h-5" />
      <ToggleGroup size="sm" defaultValue={["left"]} aria-label="Alignment">
        <Toggle value="left" icon={<AlignLeft />} label="Align left" />
        <Toggle value="center" icon={<AlignCenter />} label="Align center" />
        <Toggle value="right" icon={<AlignRight />} label="Align right" />
      </ToggleGroup>
      <Separator orientation="vertical" className="mx-0.5 h-5" />
      <Toggle size="sm" icon={<ListOrdered />} label="Numbered list" />
      <Toggle size="sm" icon={<Quote />} label="Quote" />
      <Toggle size="sm" icon={<Link />} label="Link" shortcut="⌘K" />
    </div>
  );
}
