"use client";

import * as React from "react";
import {
  Bold,
  ChevronDown,
  Code,
  Italic,
  Quote,
  Redo,
  Underline,
  Undo,
} from "@neume-icons/react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/registry/consort/components/dropdown-menu";
import {
  Toggle,
  ToggleGroup,
} from "@/registry/consort/components/toggle-group";
import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarSeparator,
  ToolbarToggle,
} from "@/registry/consort/components/toolbar";

const BLOCKS = [
  { value: "paragraph", label: "Paragraph" },
  { value: "h1", label: "Heading 1" },
  { value: "h2", label: "Heading 2" },
  { value: "h3", label: "Heading 3" },
];

/**
 * An editor's toolbar: a menu for the kind of block, the text styles, a lone toggle, and undo
 * and redo. One tab stop; the arrows go from the menu's trigger to redo.
 */
export default function ToolbarEditor() {
  const [block, setBlock] = React.useState("paragraph");
  const blockLabel = BLOCKS.find((option) => option.value === block)?.label;

  return (
    <Toolbar aria-label="Formatting">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <ToolbarButton
              iconEnd={<ChevronDown />}
              className="w-28 justify-between"
            />
          }
        >
          {blockLabel}
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuRadioGroup value={block} onValueChange={setBlock}>
            {BLOCKS.map((option) => (
              <DropdownMenuRadioItem key={option.value} value={option.value}>
                {option.label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ToolbarSeparator />
      <ToggleGroup
        multiple
        size="sm"
        defaultValue={["bold"]}
        aria-label="Text style"
      >
        <Toggle value="bold" icon={<Bold />} label="Bold" shortcut="⌘B" />
        <Toggle value="italic" icon={<Italic />} label="Italic" shortcut="⌘I" />
        <Toggle
          value="underline"
          icon={<Underline />}
          label="Underline"
          shortcut="⌘U"
        />
        <Toggle value="code" icon={<Code />} label="Code" shortcut="⌘E" />
      </ToggleGroup>
      <ToolbarSeparator />
      <ToolbarToggle icon={<Quote />} label="Quote" />
      <ToolbarSeparator />
      <ToolbarGroup aria-label="History">
        <ToolbarButton icon={<Undo />} label="Undo" shortcut="⌘Z" />
        <ToolbarButton icon={<Redo />} label="Redo" shortcut="⌘⇧Z" disabled />
      </ToolbarGroup>
    </Toolbar>
  );
}
