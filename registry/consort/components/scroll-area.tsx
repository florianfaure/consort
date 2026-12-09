"use client";

import * as React from "react";
import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area";
import { cn } from "@/lib/utils";

/** How far the edge fades, in px, once there is that much left to scroll on that side. */
const FADE = 32;

/**
 * One axis's fade: each end goes transparent over as many pixels as are left to scroll there, up
 * to `FADE`. At the very start nothing fades; a few pixels in, a thin fade; past `FADE`, the full
 * one. So the edge says "there's more" exactly when there is.
 */
function fade(direction: "bottom" | "right", start: string, end: string) {
  return `linear-gradient(to ${direction}, transparent, #000 min(${FADE}px, var(${start}, 0px)), #000 calc(100% - min(${FADE}px, var(${end}, 0px))), transparent)`;
}

const FADES: React.CSSProperties = {
  maskImage: [
    fade("bottom", "--scroll-area-overflow-y-start", "--scroll-area-overflow-y-end"),
    fade("right", "--scroll-area-overflow-x-start", "--scroll-area-overflow-x-end"),
  ].join(", "),
  // Both fades apply: what shows is what each one lets through.
  maskComposite: "intersect",
};

/**
 * A scrollbar: hidden at rest, it fades in while the pointer is over the area or the content
 * scrolls, and fades out a moment after. A thin rounded thumb, inset from the edge, that grows a
 * little wider under the pointer, to be easier to catch.
 */
function Scrollbar({ orientation }: { orientation: "vertical" | "horizontal" }) {
  return (
    <BaseScrollArea.Scrollbar
      orientation={orientation}
      data-slot="scroll-area-scrollbar"
      className={cn(
        "group/scrollbar flex touch-none p-0.5 select-none",
        "opacity-0 transition-opacity delay-500 duration-300 ease-consort-out",
        "data-hovering:opacity-100 data-hovering:delay-0 data-hovering:duration-150",
        "data-scrolling:opacity-100 data-scrolling:delay-0 data-scrolling:duration-75",
        "motion-reduce:transition-none",
        orientation === "vertical" ? "w-3 justify-end" : "h-3 flex-col justify-end",
      )}
    >
      <BaseScrollArea.Thumb
        data-slot="scroll-area-thumb"
        className={cn(
          "rounded-full bg-consort-fg/25 transition-[width,height,background-color] duration-150 ease-consort-out",
          "group-hover/scrollbar:bg-consort-fg/40 active:bg-consort-fg/50",
          "motion-reduce:transition-none",
          orientation === "vertical"
            ? "w-1.5 group-hover/scrollbar:w-2"
            : "h-1.5 group-hover/scrollbar:h-2",
        )}
      />
    </BaseScrollArea.Scrollbar>
  );
}

export interface ScrollAreaProps extends Omit<BaseScrollArea.Root.Props, "className" | "render"> {
  /** Classes for the area: give it a height, or a max height, and a width if it scrolls sideways. */
  className?: string;
  /** The element that scrolls, to read or set its position: scroll a log to its end. */
  viewportRef?: React.Ref<HTMLDivElement>;
  /**
   * Whether the box takes the focus, so the arrow keys scroll it. Turn it off when the content
   * leads the keyboard itself, as a menu or a list of options does: what it highlights scrolls
   * into view on its own.
   */
  focusable?: boolean;
}

/**
 * A box whose content scrolls, with Consort's own scrollbars: thin, hidden at rest, shown while
 * the pointer is over it or it scrolls. Its edges fade where there is more to scroll, and only
 * there. Up, down, sideways or both: a scrollbar shows for each way the content overflows.
 *
 * It scrolls like the page does, with the wheel, a trackpad, a finger or the keyboard; the
 * scrollbars are drawn over the content, which keeps its full width.
 */
export function ScrollArea({
  className,
  viewportRef,
  focusable = true,
  children,
  ...props
}: ScrollAreaProps) {
  return (
    <BaseScrollArea.Root
      data-slot="scroll-area"
      className={cn("relative flex min-h-0 min-w-0 flex-col overflow-hidden", className)}
      {...props}
    >
      <BaseScrollArea.Viewport
        ref={viewportRef}
        data-slot="scroll-area-viewport"
        style={FADES}
        tabIndex={focusable ? undefined : -1}
        className={cn(
          "min-h-0 flex-1 overscroll-contain rounded-[inherit]",
          // What scrolls into view, by the keyboard or a highlight, stops clear of the fades.
          "scroll-p-8",
          // Focusable when it scrolls, so the arrow keys move it: the ring stays inside.
          "outline-2 -outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
        )}
      >
        <BaseScrollArea.Content data-slot="scroll-area-content">{children}</BaseScrollArea.Content>
      </BaseScrollArea.Viewport>
      <Scrollbar orientation="vertical" />
      <Scrollbar orientation="horizontal" />
      <BaseScrollArea.Corner />
    </BaseScrollArea.Root>
  );
}
