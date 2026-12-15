"use client";

import * as React from "react";
import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area";
import { cn } from "@/lib/utils";
import { SCROLL_FADE, ScrollFade, scrollFadeMask } from "@/registry/consort/ui/scroll-fade";

/**
 * Each end fades over as many pixels as are left to scroll there, up to `SCROLL_FADE`: at the
 * very start nothing fades; a few pixels in, a thin fade; further, the full one. So the edge says
 * "there's more" exactly when there is.
 */
const left = (variable: string) => `min(${SCROLL_FADE}px, var(${variable}, 0px))`;

const FADES: React.CSSProperties = {
  maskImage: [
    scrollFadeMask(
      "y",
      left("--scroll-area-overflow-y-start"),
      left("--scroll-area-overflow-y-end"),
    ),
    scrollFadeMask(
      "x",
      left("--scroll-area-overflow-x-start"),
      left("--scroll-area-overflow-x-end"),
    ),
  ].join(", "),
  // Both fades apply: what shows is what each one lets through.
  maskComposite: "intersect",
};

/** A band of blur over each edge with more past it, shown by the root's overflow attributes. */
const BANDS = {
  top: "group-data-overflow-y-start/scroll-area:opacity-100",
  bottom: "group-data-overflow-y-end/scroll-area:opacity-100",
  left: "group-data-overflow-x-start/scroll-area:opacity-100",
  right: "group-data-overflow-x-end/scroll-area:opacity-100",
} as const;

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
      className={cn(
        "group/scroll-area relative flex min-h-0 min-w-0 flex-col overflow-hidden",
        className,
      )}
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
          "scroll-p-6",
          // Focusable when it scrolls, so the arrow keys move it: the ring stays inside.
          "outline-2 -outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
        )}
      >
        <BaseScrollArea.Content data-slot="scroll-area-content">{children}</BaseScrollArea.Content>
      </BaseScrollArea.Viewport>
      {(Object.keys(BANDS) as (keyof typeof BANDS)[]).map((edge) => (
        <ScrollFade key={edge} edge={edge} visible={false} className={cn("z-0", BANDS[edge])} />
      ))}
      <Scrollbar orientation="vertical" />
      <Scrollbar orientation="horizontal" />
      <BaseScrollArea.Corner />
    </BaseScrollArea.Root>
  );
}
