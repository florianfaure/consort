"use client";

import * as React from "react";
import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import { Check, Minus } from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { playSound } from "@/registry/consort/lib/sounds";
import { REVEAL } from "@/registry/consort/lib/motion-presets";

const curve = (ease: readonly number[]) => `cubic-bezier(${ease.join(", ")})`;

/**
 * Consort's reveal, at the scale of a 12 px check: it rises 3 px, unblurs and fades in, and leaves
 * faster, still rising. Passed to CSS as variables, read by the indicator's transitions.
 */
const CHECK_REVEAL = {
  "--reveal-lift": `${REVEAL.lift * 0.375}px`,
  "--reveal-gone": `${(-REVEAL.lift * 0.375) / 2}px`,
  "--reveal-blur": `${REVEAL.blur / 2}px`,
  "--reveal-in": `${REVEAL.enter.duration}s`,
  "--reveal-in-ease": curve(REVEAL.enter.ease),
  "--reveal-out": `${REVEAL.exit.duration}s`,
  "--reveal-out-ease": curve(REVEAL.exit.ease),
} as React.CSSProperties;

export interface CheckboxProps extends Omit<
  BaseCheckbox.Root.Props,
  "className" | "render" | "children"
> {
  /** Classes for the label that wraps the box and its text. */
  className?: string;
  /** The label, after the box. Without one, pass an `aria-label`. */
  children?: React.ReactNode;
}

/**
 * A checkbox: a small rounded box that fills with the inverse ink when ticked, and a pixel check
 * that appears in it with Consort's reveal. Half-ticked, a pixel dash.
 *
 * Built on Base UI's Checkbox, so it takes part in a form, a Base UI Field, and a CheckboxGroup,
 * where a `parent` checkbox ticks them all and shows a dash when only some are. The whole label is
 * the target; `className` styles it, the other props go to the box.
 */
export function Checkbox({ className, children, ...props }: CheckboxProps) {
  return (
    <label
      data-slot="checkbox"
      className={cn(
        "group/checkbox inline-flex cursor-consort-pointer items-start gap-2.5 text-sm text-consort-fg select-none",
        "has-data-disabled:cursor-not-allowed has-data-disabled:opacity-50",
        className,
      )}
    >
      <BaseCheckbox.Root
        className={cn(
          "group/box relative mt-0.5 grid size-4 shrink-0 cursor-[inherit] place-items-center rounded-consort-xs border",
          // At rest, a stroke a step darker than the borders, so the box holds 3:1 against the page.
          "border-[color-mix(in_oklch,var(--consort-border),var(--consort-border-strong)_75%)] bg-consort-bg",
          "transition-[background-color,border-color,scale,outline-offset,outline-color] duration-150 ease-consort-out",
          "[@media(hover:hover)]:group-[:hover:not(:has([data-disabled]))]/checkbox:not-data-checked:not-data-indeterminate:border-consort-border-strong",
          // Ticked or half-ticked, it fills with the inverse ink, as the Switch's track does.
          "data-checked:border-consort-bg-inverse data-checked:bg-consort-bg-inverse",
          "data-indeterminate:border-consort-bg-inverse data-indeterminate:bg-consort-bg-inverse",
          "text-consort-fg-inverse",
          // Pressed, it sinks a little.
          "group-[:active:not(:has([data-disabled]))]/checkbox:scale-90",
          "data-invalid:border-consort-negative aria-invalid:border-consort-negative",
          // The focus ring closes in from further out as it appears, as on the Switch.
          "outline-2 outline-offset-4 outline-transparent focus-visible:outline-offset-2 focus-visible:outline-consort-ring",
          // A larger invisible hit area, for a box with no visible label.
          "after:absolute after:-inset-2 after:content-['']",
        )}
        {...props}
        onCheckedChange={(checked, details) => {
          playSound(checked ? "toggleOn" : "toggleOff");
          props.onCheckedChange?.(checked, details);
        }}
      >
        <BaseCheckbox.Indicator
          style={CHECK_REVEAL}
          className={cn(
            "grid place-items-center",
            // The reveal, as the box fills: it rises in, unblurring and fading in,
            // and leaves faster, still rising. Base UI waits for the exit before unmounting it.
            "transition-[opacity,translate,filter] duration-(--reveal-in) ease-(--reveal-in-ease)",
            "data-starting-style:translate-y-(--reveal-lift) data-starting-style:opacity-0 data-starting-style:blur-(--reveal-blur)",
            "data-ending-style:translate-y-(--reveal-gone) data-ending-style:opacity-0 data-ending-style:blur-(--reveal-blur)",
            "data-ending-style:duration-(--reveal-out) data-ending-style:ease-(--reveal-out-ease)",
            // Reduced motion keeps the fade alone.
            "motion-reduce:translate-y-0! motion-reduce:blur-none!",
          )}
        >
          {/* Twelve px, one pixel of the icon per screen pixel. */}
          <Check size={12} className="group-data-indeterminate/box:hidden" />
          <Minus size={12} className="hidden group-data-indeterminate/box:block" />
        </BaseCheckbox.Indicator>
      </BaseCheckbox.Root>
      {children}
    </label>
  );
}

export interface CheckboxGroupProps extends Omit<BaseCheckboxGroup.Props, "className" | "render"> {
  className?: string;
}

/**
 * A list of checkboxes that share one value, the array of the ticked ones' `value`s. Name it with
 * `aria-labelledby` pointing at its heading. A `Checkbox` with `parent` inside it ticks every
 * value in `allValues`.
 */
export function CheckboxGroup({ className, ...props }: CheckboxGroupProps) {
  return (
    <BaseCheckboxGroup
      data-slot="checkbox-group"
      className={cn("flex flex-col gap-3", className)}
      {...props}
    />
  );
}
