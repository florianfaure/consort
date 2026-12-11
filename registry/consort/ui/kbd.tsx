import * as React from "react";
import { cn } from "@/lib/utils";

/** Pixel corners: two 2 px steps at each corner, whatever the key's width. */
const PIXEL_CORNERS =
  "polygon(4px 0, calc(100% - 4px) 0, calc(100% - 4px) 2px, calc(100% - 2px) 2px, calc(100% - 2px) 4px, 100% 4px, 100% calc(100% - 4px), calc(100% - 2px) calc(100% - 4px), calc(100% - 2px) calc(100% - 2px), calc(100% - 4px) calc(100% - 2px), calc(100% - 4px) 100%, 4px 100%, 4px calc(100% - 2px), 2px calc(100% - 2px), 2px calc(100% - 4px), 0 calc(100% - 4px), 0 4px, 2px 4px, 2px 2px, 4px 2px)";

/**
 * A key on the keyboard, as a small keycap with pixel corners in the pixel accent. One key per
 * `Kbd`: put several side by side for a combination.
 */
export function Kbd({ className, style, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      style={{ clipPath: PIXEL_CORNERS, ...style }}
      className={cn(
        "inline-flex h-5 min-w-5 shrink-0 items-center justify-center px-1",
        "bg-consort-bg-muted font-consort-accent text-xs leading-none text-consort-fg-muted select-none",
        "[&_svg]:size-3",
        className,
      )}
      {...props}
    />
  );
}

/** The modifiers, each a key of its own. */
const MODIFIERS = new Set(["⌘", "⇧", "⌥", "⌃"]);

/**
 * A shortcut, written as people read it, split into its keys, one `Kbd` each: `"⌘⇧P"` gives
 * `["⌘", "⇧", "P"]`, `"⌘Enter"` gives `["⌘", "Enter"]`, `"Ctrl+K"` gives `["Ctrl", "K"]`.
 */
export function shortcutKeys(shortcut: string) {
  if (shortcut.length > 1 && shortcut.includes("+")) {
    return shortcut.split("+").filter(Boolean);
  }
  const keys: string[] = [];
  let rest = [...shortcut];
  while (rest.length > 1 && MODIFIERS.has(rest[0])) {
    keys.push(rest[0]);
    rest = rest.slice(1);
  }
  if (rest.length) keys.push(rest.join(""));
  return keys;
}
