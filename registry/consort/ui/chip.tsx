"use client";

import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { Close } from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

/** The icons' size, in px: Neume draws each size on its own grid, so it is asked for, not scaled. */
const ICON_SIZE = 12;

/**
 * The cross, or the icon given in its place, from Neume, asked for at its size. Anything else, an
 * HTML or SVG element included, is left as it is, fitted by CSS.
 */
function sized(icon: React.ReactNode) {
  return React.isValidElement(icon) && typeof icon.type !== "string"
    ? React.cloneElement(icon as React.ReactElement<{ size?: number }>, { size: ICON_SIZE })
    : icon;
}

type Size = "sm" | "md";

/** Pixel corners: two 2 px steps at each corner, as on the Kbd. The cross inherits them. */
const PIXEL_CORNERS =
  "polygon(4px 0, calc(100% - 4px) 0, calc(100% - 4px) 2px, calc(100% - 2px) 2px, calc(100% - 2px) 4px, 100% 4px, 100% calc(100% - 4px), calc(100% - 2px) calc(100% - 4px), calc(100% - 2px) calc(100% - 2px), calc(100% - 4px) calc(100% - 2px), calc(100% - 4px) 100%, 4px 100%, 4px calc(100% - 2px), 2px calc(100% - 2px), 2px calc(100% - 4px), 0 calc(100% - 4px), 0 4px, 2px 4px, 2px 2px, 4px 2px)";

/** How brightly the pixels light up under the pointer, on the cross. */
const GLOW = 0.11;

/**
 * Each size: the chip's height and text, and the cross, a square as tall as the chip. A small gap
 * keeps its tint off the label, and its inner corners are rounded, like a Button's; its outer
 * ones are the chip's pixel corners.
 */
const SIZES: Record<Size, { chip: string; remove: string }> = {
  sm: {
    chip: "h-5 gap-0.5 pl-1.5 text-xs [&:not(:has([data-slot=chip-remove]))]:pr-1.5",
    remove: "size-5 rounded-l-[3px]",
  },
  md: {
    chip: "h-6 gap-1 pl-2 text-sm [&:not(:has([data-slot=chip-remove]))]:pr-2",
    remove: "size-6 rounded-l-consort-xs",
  },
};

const SizeContext = React.createContext<Size>("md");

export interface ChipProps extends useRender.ComponentProps<"span"> {
  /** `sm` beside small text and in a small field, `md` everywhere else. */
  size?: Size;
}

/**
 * A short label, as a small tag with pixel corners: a filter, a label, a value picked in a
 * Combobox. Put a `ChipRemove` last inside it to let it be removed.
 */
export function Chip({ render, size = "md", className, style, ...props }: ChipProps) {
  const element = useRender({
    render,
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        ...{ "data-slot": "chip" },
        style: { clipPath: PIXEL_CORNERS, ...style },
        className: cn(
          "inline-flex max-w-full min-w-0 shrink-0 items-center bg-consort-bg-muted text-consort-fg select-none",
          "[&>span]:truncate",
          // Reached with the keyboard, it carries the ring inside it, where the corners keep it.
          "outline-2 -outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
          SIZES[size].chip,
          className,
        ),
      },
      props,
    ),
  });
  return <SizeContext.Provider value={size}>{element}</SizeContext.Provider>;
}

export interface ChipRemoveProps extends useRender.ComponentProps<"button"> {
  /** What the cross does, for assistive tech: "Remove Design". */
  label: string;
}

/**
 * The cross that removes a chip, last inside it: a square as tall as the chip, flush with its
 * end, whose corners it inherits.
 */
export function ChipRemove({ render, label, className, children, ...props }: ChipRemoveProps) {
  const size = React.useContext(SizeContext);
  return useRender({
    render,
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        type: "button",
        "aria-label": label,
        ...{ "data-slot": "chip-remove" },
        className: cn(
          "relative isolate grid shrink-0 cursor-consort-pointer place-items-center overflow-hidden",
          "disabled:pointer-events-none",
          "transition-[color,background-color] duration-150 ease-consort-out",
          "outline-2 -outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
          "[&_svg]:size-3 [&_svg]:transition-transform [&_svg]:duration-150 active:[&_svg]:scale-75",
          "motion-reduce:active:[&_svg]:scale-100",
          // Quiet at rest; under the pointer, a shade darker with the full ink, like a ghost button.
          "text-consort-fg-subtle hover:bg-current/10 hover:text-consort-fg",
          SIZES[size].remove,
          className,
        ),
      },
      props,
      {
        children: (
          <>
            <PixelGlow strength={GLOW} />
            {sized(children ?? <Close />)}
          </>
        ),
      },
    ),
  });
}
