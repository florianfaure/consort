"use client";

import * as React from "react";
import { Check } from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { REVEAL } from "@/registry/consort/lib/motion-presets";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

type StepState = "done" | "current" | "upcoming";

const curve = (ease: readonly number[]) => `cubic-bezier(${ease.join(", ")})`;

/** Consort's reveal, at the scale of a 12 px check, as in the Checkbox. Read by CSS. */
const CHECK_REVEAL = {
  "--reveal-lift": `${REVEAL.lift * 0.375}px`,
  "--reveal-blur": `${REVEAL.blur / 2}px`,
  "--reveal-in": `${REVEAL.enter.duration}s`,
  "--reveal-in-ease": curve(REVEAL.enter.ease),
  "--reveal-out": `${REVEAL.exit.duration}s`,
} as React.CSSProperties;

interface StepperContextValue {
  value: number;
  count: number;
  vertical: boolean;
  onValueChange?: (value: number) => void;
}

const StepperContext = React.createContext<StepperContextValue | null>(null);
const StepIndexContext = React.createContext(0);

export interface StepperProps extends Omit<React.ComponentProps<"ol">, "onChange"> {
  /** The current step, from 0. The steps before it are done; past the last one, all of them are. */
  value: number;
  /** Called with a done step's index when it is pressed. Without it, the steps only show the way. */
  onValueChange?: (value: number) => void;
  /** Across, for a few steps above a form; upright, for a longer list with descriptions. */
  orientation?: "horizontal" | "vertical";
  /** The steps, as `Step`s. */
  children: React.ReactNode;
}

/**
 * The steps of a task done in order: a checkout, a setup, an onboarding. Each step is a segment,
 * all of them the same length and the same distance apart, with the step's number in the pixel
 * accent and its name beside it. The segments up to the current step are filled with the inverse
 * ink: moving forward fills the next one from its start, going back empties it. A done step
 * takes a check after its number.
 *
 * Across, the segments sit above the names. In a stepper narrower than 28 rem, the names give way
 * to one line under the segments, for the current step: "Step 2 of 4 · Shipping". Upright, each
 * segment runs down the side of its step, as tall as its name and description.
 *
 * With `onValueChange`, the done steps are buttons that go back to them; the steps ahead never
 * are, so the task stays in order. An ordered list, the current step marked with `aria-current`.
 * `className` and `style` go to the wrapper; the other props, such as `aria-label`, to the list.
 */
export function Stepper({
  value,
  onValueChange,
  orientation = "horizontal",
  className,
  style,
  children,
  ...props
}: StepperProps) {
  const steps = React.Children.toArray(children).filter(React.isValidElement);
  const vertical = orientation === "vertical";
  const context = React.useMemo(
    () => ({ value, count: steps.length, vertical, onValueChange }),
    [value, steps.length, vertical, onValueChange],
  );
  return (
    <StepperContext.Provider value={context}>
      <div
        data-slot="stepper"
        data-orientation={orientation}
        style={{ ...CHECK_REVEAL, ...style }}
        // Across, a container: below 28 rem, the names give way to one line for the current step.
        className={cn("w-full text-sm", !vertical && "@container/stepper", className)}
      >
        <ol
          className={cn(
            vertical
              ? "flex flex-col gap-3"
              : // One column per step, all as wide as each other, so the segments are too.
                "relative grid auto-cols-fr grid-flow-col gap-x-1.5 @max-md/stepper:pb-7",
          )}
          {...props}
        >
          {steps.map((step, index) => (
            <StepIndexContext.Provider key={step.key ?? index} value={index}>
              {step}
            </StepIndexContext.Provider>
          ))}
        </ol>
      </div>
    </StepperContext.Provider>
  );
}

export interface StepProps extends Omit<React.ComponentProps<"li">, "title"> {
  /** The step's name, beside its segment. */
  title: React.ReactNode;
  /** A line under the name, in the quieter ink: what the step asks for. */
  description?: React.ReactNode;
}

/** One step of a `Stepper`. Its place in the list gives its number and its state. */
export function Step({ title, description, className, ...props }: StepProps) {
  const stepper = React.useContext(StepperContext);
  const index = React.useContext(StepIndexContext);
  if (!stepper) throw new Error("A Step goes inside a Stepper.");
  const { value, count, vertical, onValueChange } = stepper;
  const state: StepState = index < value ? "done" : index === value ? "current" : "upcoming";
  // A done step goes back to it, when the stepper lets it.
  const pressable = state === "done" && onValueChange !== undefined;
  const titleId = React.useId();

  const text = (
    <span
      className={cn(
        "flex min-w-0 flex-col gap-0.5",
        // Across and narrow, the names give way to one line under the segments, for the current
        // step only. The others keep their name for assistive tech, and as their button's name.
        !vertical &&
          (state === "current"
            ? "@max-md/stepper:absolute @max-md/stepper:inset-x-0 @max-md/stepper:bottom-0 @max-md/stepper:flex-row @max-md/stepper:items-baseline @max-md/stepper:gap-2"
            : "@max-md/stepper:sr-only"),
      )}
    >
      <span
        className={cn(
          "flex shrink-0 items-center gap-1 font-consort-accent text-xs tabular-nums transition-colors duration-200",
          state === "upcoming" ? "text-consort-fg-subtle" : "text-consort-fg-muted",
        )}
      >
        <span>
          Step {index + 1}
          {!vertical && state === "current" && (
            <span className="hidden @max-md/stepper:inline"> of {count}</span>
          )}
        </span>
        <DoneCheck shown={state === "done"} />
      </span>
      <span
        id={titleId}
        className={cn(
          "font-medium transition-colors duration-200",
          vertical ? "text-pretty" : "truncate",
          state === "upcoming" ? "text-consort-fg-muted" : "text-consort-fg",
        )}
      >
        {title}
        {state === "done" && <span className="sr-only"> (completed)</span>}
      </span>
      {description != null && (
        <span
          className={cn(
            "text-xs text-pretty text-consort-fg-subtle",
            // Across, a description shows only while the names do.
            !vertical && "truncate @max-md/stepper:hidden",
          )}
        >
          {description}
        </span>
      )}
    </span>
  );

  return (
    <li
      data-slot="step"
      data-state={state}
      aria-current={state === "current" ? "step" : undefined}
      className={cn(
        "flex min-w-0",
        // Only a pressable step is positioned: the current one's line, in a narrow stepper,
        // reaches across the whole stepper.
        pressable && "relative isolate",
        className,
      )}
      {...props}
    >
      {/* A done step's button lies under its content and reaches 8 px past it, so its tint has
          room around the segment. The content stays the same element whatever the step's state,
          so its segment and its check move from one state to the next instead of jumping. */}
      {pressable && (
        <button
          type="button"
          aria-labelledby={titleId}
          onClick={() => onValueChange(index)}
          className={cn(
            "absolute -inset-2 isolate cursor-consort-pointer rounded-consort-md outline-none transition-colors duration-150",
            "[@media(hover:hover)]:hover:bg-consort-bg-muted",
            "focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-consort-ring",
          )}
        >
          <PixelGlow strength={0.11} />
        </button>
      )}
      <div
        className={cn(
          "flex w-full min-w-0",
          vertical ? "gap-3" : "flex-col gap-2.5",
          // Over the button, letting the pointer through to it.
          pressable && "pointer-events-none relative",
        )}
      >
        <Segment state={state} vertical={vertical} />
        {text}
      </div>
    </li>
  );
}

/**
 * A step's segment: a grey track, filled with the inverse ink up to the current step. The fill
 * grows from the segment's start as the step is reached, and shrinks back to it as it is left.
 */
function Segment({ state, vertical }: { state: StepState; vertical: boolean }) {
  const filled = state !== "upcoming";
  return (
    <span
      aria-hidden
      data-slot="step-segment"
      className={cn(
        "relative shrink-0 overflow-hidden rounded-full",
        // A grey a step darker than the borders, as the Progress's track.
        "bg-[color-mix(in_oklch,var(--consort-border),var(--consort-border-strong)_20%)]",
        vertical ? "w-1 self-stretch" : "h-1 w-full",
      )}
    >
      <span
        className={cn(
          "absolute inset-0 rounded-full bg-consort-bg-inverse",
          "transition-[scale] duration-500 ease-consort-out motion-reduce:duration-150",
          vertical ? "origin-top" : "origin-left rtl:origin-right",
          !filled && (vertical ? "scale-y-0" : "scale-x-0"),
        )}
      />
    </span>
  );
}

/** The check after a done step's number: it rises in with Consort's reveal, and leaves faster. */
function DoneCheck({ shown }: { shown: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid place-items-center text-consort-fg transition-[opacity,translate,filter]",
        shown
          ? "duration-(--reveal-in) ease-(--reveal-in-ease)"
          : "translate-y-(--reveal-lift) opacity-0 blur-(--reveal-blur) duration-(--reveal-out)",
        "motion-reduce:translate-y-0! motion-reduce:blur-none!",
      )}
    >
      {/* Twelve px, one pixel of the icon per screen pixel. */}
      <Check size={12} />
    </span>
  );
}
