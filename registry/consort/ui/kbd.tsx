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
