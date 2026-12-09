"use client";

import { Bold, Code, Italic, Link, Strikethrough } from "@neume-icons/react";
import { Tooltip } from "@/registry/consort/components/tooltip";
import { Button } from "@/registry/consort/ui/button";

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
      className="flex items-center gap-1 rounded-consort-lg bg-consort-bg-muted p-1"
    >
      {TOOLS.map(({ label, shortcut, icon: Icon }) => (
        <Tooltip key={label} label={label} shortcut={shortcut}>
          {/* The Button's own tooltip gives way to the one shown here. */}
          <Button
            variant="ghost"
            size="sm"
            icon={<Icon />}
            label={label}
            shortcut={shortcut}
            tooltip={false}
          />
        </Tooltip>
      ))}
    </div>
  );
}
