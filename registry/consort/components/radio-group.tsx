"use client";

import * as React from "react";
import { Radio as BaseRadio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { cn } from "@/lib/utils";
import { playSound } from "@/registry/consort/lib/sounds";

/** The dot: 8 px of 2 px pixels, a 4 by 4 grid with its corners off, a round dot drawn in pixels. */
const PIXEL_DOT =
  "polygon(2px 0, 6px 0, 6px 2px, 8px 2px, 8px 6px, 6px 6px, 6px 8px, 2px 8px, 2px 6px, 0 6px, 0 2px, 2px 2px)";

export interface RadioGroupProps extends Omit<BaseRadioGroup.Props, "className" | "render"> {
  className?: string;
}

/**
 * A set of options of which exactly one is picked. Name it with `aria-labelledby` pointing at its
 * heading. The arrow keys move between options and pick as they go; Tab leaves the group.
 */
export function RadioGroup({ className, onValueChange, ...props }: RadioGroupProps) {
  return (
    <BaseRadioGroup
      data-slot="radio-group"
      className={cn("flex flex-col gap-3", className)}
      onValueChange={(value, details) => {
        playSound("toggleOn");
        onValueChange?.(value, details);
      }}
      {...props}
    />
  );
}

export interface RadioProps extends Omit<
  BaseRadio.Root.Props,
  "className" | "render" | "children"
> {
  /** Classes for the label that wraps the circle and its text. */
  className?: string;
  /** The label, after the circle. Without one, pass an `aria-label`. */
  children?: React.ReactNode;
}

/**
 * An option of a RadioGroup: a circle that fills with the inverse ink when picked, a pixel dot
 * growing in its middle on a light spring. The whole label is the target; `className` styles it,
 * the other props go to the circle.
 */
export function Radio({ className, children, ...props }: RadioProps) {
  return (
    <label
      data-slot="radio"
      className={cn(
        "group/radio inline-flex cursor-consort-pointer items-start gap-2.5 text-sm text-consort-fg select-none",
        "has-data-disabled:cursor-not-allowed has-data-disabled:opacity-50",
        className,
      )}
    >
      <BaseRadio.Root
        className={cn(
          "relative mt-0.5 grid size-4 shrink-0 cursor-[inherit] place-items-center rounded-full border",
          // At rest, a stroke a step darker than the borders, so the circle holds 3:1 against the page.
          "border-[color-mix(in_oklch,var(--consort-border),var(--consort-border-strong)_75%)] bg-consort-bg",
          "transition-[background-color,border-color,scale,outline-offset,outline-color] duration-150 ease-consort-out",
          "[@media(hover:hover)]:group-[:hover:not(:has([data-disabled]))]/radio:not-data-checked:border-consort-border-strong",
          // Picked, it fills with the inverse ink, as the Checkbox and the Switch do.
          "data-checked:border-consort-bg-inverse data-checked:bg-consort-bg-inverse",
          // Pressed, it sinks a little.
          "group-[:active:not(:has([data-disabled]))]/radio:scale-90",
          "data-invalid:border-consort-negative aria-invalid:border-consort-negative",
          // The focus ring closes in from further out as it appears, as on the Switch.
          "outline-2 outline-offset-4 outline-transparent focus-visible:outline-offset-2 focus-visible:outline-consort-ring",
          // A larger invisible hit area, for a circle with no visible label.
          "after:absolute after:-inset-2 after:content-['']",
        )}
        {...props}
      >
        <BaseRadio.Indicator
          keepMounted
          style={{ clipPath: PIXEL_DOT }}
          className={cn(
            "size-2 scale-0 bg-consort-fg-inverse",
            // It grows in on the spring once the circle has filled, and shrinks away quickly.
            "transition-[scale] duration-100 ease-consort-out",
            "data-checked:scale-100 data-checked:delay-50 data-checked:duration-300 data-checked:ease-consort-spring",
            "motion-reduce:transition-none",
          )}
        />
      </BaseRadio.Root>
      {children}
    </label>
  );
}
