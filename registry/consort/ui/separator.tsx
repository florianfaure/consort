import * as React from "react";
import { Separator as BaseSeparator } from "@base-ui/react/separator";
import { cn } from "@/lib/utils";

type Orientation = "horizontal" | "vertical";

export interface SeparatorProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** `horizontal` between stacked content, `vertical` between items side by side. */
  orientation?: Orientation;
  /** A word or two in the middle of a horizontal line, such as "or". */
  children?: React.ReactNode;
}

/** The line itself: a pixel of the border colour, the length of its parent. */
const LINE = "shrink-0 bg-consort-border";

/**
 * A thin line between two groups: stacked sections, or items side by side. A horizontal one can
 * carry a word in the middle, such as "or" between two ways to sign in.
 *
 * Built on Base UI's Separator: it is a `separator`, with its orientation, for assistive tech.
 * With words, the words are read and the lines are decoration.
 */
export function Separator({
  orientation = "horizontal",
  className,
  children,
  ...props
}: SeparatorProps) {
  if (children != null && orientation === "horizontal") {
    return (
      <div
        data-slot="separator"
        data-orientation="horizontal"
        className={cn(
          "flex w-full items-center gap-3 text-xs text-consort-fg-muted select-none",
          className,
        )}
        {...props}
      >
        <span aria-hidden className={cn(LINE, "h-px flex-1")} />
        <span className="shrink-0">{children}</span>
        <span aria-hidden className={cn(LINE, "h-px flex-1")} />
      </div>
    );
  }
  return (
    <BaseSeparator
      data-slot="separator"
      orientation={orientation}
      className={cn(
        LINE,
        // A vertical line takes the height of the row it stands in, unless given one.
        orientation === "horizontal" ? "h-px w-full" : "w-px self-stretch",
        className,
      )}
      {...props}
    />
  );
}
