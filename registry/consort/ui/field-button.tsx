import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@/lib/utils";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

const GLOW = 0.11;

/** The icons' size, in px: Neume draws each size on its own grid, so it is asked for, not scaled. */
const ICON_SIZE = 16;

/**
 * The button's icon, from Neume, asked for at its size. Anything else, an HTML or SVG element
 * included, is left as it is, fitted by CSS.
 */
function sized(icon: React.ReactNode) {
  return React.isValidElement(icon) && typeof icon.type !== "string"
    ? React.cloneElement(icon as React.ReactElement<{ size?: number }>, { size: ICON_SIZE })
    : icon;
}

/**
 * Each field size, and the button that fits in it: 3 px off the field's stroke, with a radius
 * that keeps the two corners concentric.
 */
const SIZES = {
  sm: "size-6 rounded-consort-sm",
  md: "size-8 rounded-consort-md",
} as const;

export interface FieldButtonProps extends useRender.ComponentProps<"button"> {
  /** The size of the field it sits in. */
  size?: keyof typeof SIZES;
}

/**
 * A small square button inside a field, for a lone icon: the cross that empties it, a copy
 * button, the − and + of a number. Quiet at rest in the field's subtle ink; under the pointer it
 * tints, with pixels around the cursor, and a press sinks it. Give it a name with `aria-label`.
 *
 * Shared by the Input, the Textarea, the Combobox and the Number Field, so their buttons stay
 * alike. Pass it to a Base UI part with `render`, such as `<Combobox.Clear render={<FieldButton />} />`.
 */
export function FieldButton({
  render,
  size = "md",
  className,
  children,
  ...props
}: FieldButtonProps) {
  return useRender({
    render,
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        type: "button",
        ...{ "data-slot": "field-button" },
        className: cn(
          "relative isolate grid shrink-0 cursor-consort-pointer place-items-center overflow-hidden text-consort-fg-subtle",
          "transition-[color,background-color,opacity,scale] duration-150 ease-consort-out",
          "hover:bg-consort-bg-muted hover:text-consort-fg active:scale-90 motion-reduce:active:scale-100",
          "outline-2 outline-transparent focus-visible:outline-consort-ring",
          "disabled:pointer-events-none data-disabled:pointer-events-none data-disabled:opacity-40",
          "[&_svg]:size-4",
          SIZES[size],
          className,
        ),
      },
      props,
      {
        children: (
          <>
            <PixelGlow strength={GLOW} />
            {sized(children)}
          </>
        ),
      },
    ),
  });
}
