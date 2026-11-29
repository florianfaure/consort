"use client";

import * as React from "react";
import { MotionConfig, motion, type Transition } from "motion/react";
import { cn } from "@/lib/utils";

type Size = "sm" | "md" | "lg";
type Variant = "track" | "ghost";

/** A short spring with a touch of bounce: quick to land, soft at the end. */
const DEFAULT_TRANSITION: Transition = { type: "spring", bounce: 0.2, duration: 0.45 };

/** How far a pointer travels before a press becomes a drag, in px. */
const DRAG_THRESHOLD = 4;

type SegmentedControlContextValue = {
  name: string;
  value: string | undefined;
  select: (value: string) => void;
  size: Size;
  variant: Variant;
  disabled: boolean;
  transition: Transition;
  thumbId: string;
};

const SegmentedControlContext = React.createContext<SegmentedControlContextValue | null>(null);

function useSegmentedControl() {
  const context = React.useContext(SegmentedControlContext);
  if (!context) throw new Error("SegmentedControlItem must be used inside a SegmentedControl.");
  return context;
}

export interface SegmentedControlProps
  extends Omit<React.ComponentPropsWithoutRef<"div">, "defaultValue" | "onChange"> {
  /** The selected value, when you control it. */
  value?: string;
  /** The value selected on first render, when you don't. */
  defaultValue?: string;
  /** Called with the new value on click, drag, arrow keys or touch. */
  onValueChange?: (value: string) => void;
  /** The radio group name, for native form submission. Generated when omitted. */
  name?: string;
  /** Height and type size of the segments. */
  size?: Size;
  /** `track`: a raised thumb on a tinted track. `ghost`: a tinted thumb on the page. */
  variant?: Variant;
  /** Disables every segment. */
  disabled?: boolean;
  /** The Motion transition of the thumb. */
  transition?: Transition;
}

/**
 * A row of mutually exclusive options with a thumb that glides to the selected one.
 *
 * Built on native radio inputs: arrow keys, focus, form submission and screen readers work
 * without extra code. The thumb is a single Motion `layoutId`, so a new selection mid-flight
 * redirects it instead of restarting it. Press and slide across the segments to scrub, with a
 * finger or a cursor.
 */
export function SegmentedControl({
  value: valueProp,
  defaultValue,
  onValueChange,
  name,
  size = "md",
  variant = "track",
  disabled = false,
  transition = DEFAULT_TRANSITION,
  className,
  children,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  ...props
}: SegmentedControlProps) {
  const id = React.useId();
  const isControlled = valueProp !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue);
  const value = isControlled ? valueProp : uncontrolledValue;

  const select = React.useCallback(
    (next: string) => {
      if (next === value) return;
      if (!isControlled) setUncontrolledValue(next);
      onValueChange?.(next);
    },
    [value, isControlled, onValueChange],
  );

  // Scrubbing: a press that travels past the threshold captures the pointer, and the segment
  // under it is selected as it moves. A press that stays put is left to the native label click.
  const root = React.useRef<HTMLDivElement>(null);
  const drag = React.useRef<{ pointerId: number; startX: number; active: boolean } | null>(null);

  const selectAt = (clientX: number) => {
    const items = root.current?.querySelectorAll<HTMLElement>("[data-segmented-item]");
    if (!items?.length) return;
    let target = items[0];
    for (const item of items) {
      if (clientX >= item.getBoundingClientRect().left) target = item;
    }
    if (target.dataset.disabled === undefined && target.dataset.value) {
      select(target.dataset.value);
    }
  };

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (drag.current?.active && root.current?.hasPointerCapture(event.pointerId)) {
      root.current.releasePointerCapture(event.pointerId);
    }
    drag.current = null;
  };

  const context = React.useMemo(
    () => ({
      name: name ?? id,
      value,
      select,
      size,
      variant,
      disabled,
      transition,
      thumbId: `${id}-thumb`,
    }),
    [name, id, value, select, size, variant, disabled, transition],
  );

  return (
    <SegmentedControlContext.Provider value={context}>
      <MotionConfig reducedMotion="user">
        <div
          ref={root}
          role="radiogroup"
          aria-disabled={disabled || undefined}
          className={cn(
            "inline-grid touch-pan-y auto-cols-fr grid-flow-col rounded-full select-none",
            variant === "track" && "gap-1 bg-consort-bg-muted p-1",
            variant === "ghost" && "gap-1",
            className,
          )}
          onPointerDown={(event) => {
            onPointerDown?.(event);
            if (disabled || event.button !== 0) return;
            drag.current = { pointerId: event.pointerId, startX: event.clientX, active: false };
          }}
          onPointerMove={(event) => {
            onPointerMove?.(event);
            const current = drag.current;
            if (!current || current.pointerId !== event.pointerId) return;
            if (!current.active) {
              if (Math.abs(event.clientX - current.startX) < DRAG_THRESHOLD) return;
              current.active = true;
              event.currentTarget.setPointerCapture(event.pointerId);
            }
            selectAt(event.clientX);
          }}
          onPointerUp={(event) => {
            onPointerUp?.(event);
            endDrag(event);
          }}
          onPointerCancel={(event) => {
            onPointerCancel?.(event);
            endDrag(event);
          }}
          {...props}
        >
          {children}
        </div>
      </MotionConfig>
    </SegmentedControlContext.Provider>
  );
}

const SIZES: Record<Size, { item: string; icon: string }> = {
  sm: { item: "h-7 px-2.5 text-xs", icon: "w-7" },
  md: { item: "h-8 px-3 text-sm", icon: "w-8" },
  lg: { item: "h-10 px-4 text-sm", icon: "w-10" },
};

export interface SegmentedControlItemProps
  extends Omit<React.ComponentPropsWithoutRef<"label">, "children"> {
  /** The value this segment selects. */
  value: string;
  /** Disables this segment only. */
  disabled?: boolean;
  /**
   * The accessible name of an icon-only segment. Giving one also renders the segment square.
   */
  "aria-label"?: string;
  children: React.ReactNode;
}

export function SegmentedControlItem({
  value,
  disabled: disabledProp = false,
  "aria-label": ariaLabel,
  className,
  children,
  ...props
}: SegmentedControlItemProps) {
  const control = useSegmentedControl();
  const checked = control.value === value;
  const disabled = control.disabled || disabledProp;
  const iconOnly = ariaLabel !== undefined;

  return (
    <label
      data-segmented-item=""
      data-value={value}
      data-state={checked ? "on" : "off"}
      data-disabled={disabled ? "" : undefined}
      className={cn(
        "group relative inline-flex cursor-pointer items-center justify-center rounded-full font-medium whitespace-nowrap",
        "text-consort-fg-subtle transition-colors duration-200 ease-consort-out",
        "hover:text-consort-fg data-[state=on]:text-consort-fg",
        "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-consort-ring",
        "data-disabled:cursor-not-allowed data-disabled:opacity-50 data-disabled:hover:text-consort-fg-subtle",
        // A taller invisible hit area, so small sizes stay easy to tap.
        "after:absolute after:inset-x-0 after:-inset-y-1.5 after:content-['']",
        SIZES[control.size].item,
        iconOnly && cn("px-0", SIZES[control.size].icon),
        className,
      )}
      {...props}
    >
      <input
        type="radio"
        className="sr-only"
        name={control.name}
        value={value}
        checked={checked}
        disabled={disabled}
        aria-label={ariaLabel}
        onChange={() => control.select(value)}
      />
      {checked && (
        <motion.span
          layoutId={control.thumbId}
          aria-hidden
          transition={control.transition}
          // Motion corrects a border radius set in `style` while the thumb stretches.
          style={{ borderRadius: 9999 }}
          className={cn(
            "absolute inset-0",
            control.variant === "track"
              ? "bg-consort-bg-raised shadow-consort-sm"
              : "bg-consort-bg-muted",
          )}
        />
      )}
      <span className="relative inline-flex items-center gap-1.5 transition-transform duration-200 ease-consort-out group-active:scale-[0.96] group-data-disabled:scale-100">
        {children}
      </span>
    </label>
  );
}
