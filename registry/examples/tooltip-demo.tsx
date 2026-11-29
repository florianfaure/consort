"use client";

import { Bold, Code, Italic, Link, Strikethrough } from "@neume-icons/react";
import { Tooltip } from "@/registry/consort/components/tooltip";

const TOOLS = [
  { label: "Bold", shortcut: "⌘B", icon: Bold },
  { label: "Italic", shortcut: "⌘I", icon: Italic },
  { label: "Strikethrough", shortcut: "⌘⇧X", icon: Strikethrough },
  { label: "Code", shortcut: "⌘E", icon: Code },
  { label: "Link", shortcut: "⌘K", icon: Link },
];

export function TooltipDemo() {
  return (
    <div
      role="toolbar"
      aria-label="Formatting"
      className="flex items-center gap-1 rounded-full bg-consort-bg-muted p-1"
    >
      {TOOLS.map(({ label, shortcut, icon: Icon }) => (
        <Tooltip key={label} label={label} shortcut={shortcut}>
          <button
            type="button"
            aria-label={label}
            aria-keyshortcuts={shortcut?.replace("⌘", "Meta+").replace("⇧", "Shift+")}
            className="grid size-8 place-items-center rounded-full text-consort-fg-subtle transition-colors hover:bg-consort-bg-raised hover:text-consort-fg focus-visible:outline-2 focus-visible:outline-consort-ring"
          >
            <Icon size={16} />
          </button>
        </Tooltip>
      ))}
    </div>
  );
}
