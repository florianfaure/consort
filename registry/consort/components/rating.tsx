"use client";

import * as React from "react";
import { Star, StarHalf, StarSolid } from "@neume-icons/react";
import { motion, useReducedMotion, type Transition } from "motion/react";
import { cn } from "@/lib/utils";
import { playSound } from "@/registry/consort/lib/sounds";

/** Each star lights this long after the one before it, so a new value runs along the row. */
const STAGGER = 0.035;
/** A star lights with a small pop. */
const LIGHT: Transition = { type: "spring", bounce: 0.5, duration: 0.35 };
/**
 * Neume's half star fills the left half and its middle column of pixels, and outlines the right.
 * Its outline is cut off at that column, so the right half keeps the empty star's quieter ink
 * underneath, as the stars after it.
 */
const HALF_CLIP = "inset(0 45.83% 0 0)";
/** The icon sizes, in px: Neume draws each size on its own grid of pixels. */
const SIZES = { sm: 16, md: 20 } as const;

export interface RatingProps extends Omit<
  React.ComponentProps<"div">,
  "defaultValue" | "onChange" | "children"
> {
  /** The rating, from 0 (none) to `max`. Controlled. */
  value?: number;
  /** The rating at first, when not controlled. */
  defaultValue?: number;
  /** Called with the new rating; 0 when it is cleared. */
  onValueChange?: (value: number) => void;
  /** How many stars. */
  max?: number;
  /** `0.5` lets half a star be given. */
  step?: 1 | 0.5;
  /** Shows a rating, such as an average, without taking one: rounded to the half star. */
  readOnly?: boolean;
  disabled?: boolean;
  /** `sm` beside small text, such as in a card; `md` in a form. */
  size?: keyof typeof SIZES;
  /** Submits the rating with a form, under this name. */
  name?: string;
}

/**
 * A rating out of five stars, drawn in pixels. Under the pointer the stars light up to the one
 * it is on, in a quick cascade; a press gives that rating, and a press on the same one takes it
 * back. A finger can slide along the row. On the keyboard it is a slider: the arrows, Home, End,
 * and the digits.
 *
 * It lights no pixel glow under the pointer: the stars are pixels, and light up themselves.
 */
export function Rating({
  value: valueProp,
  defaultValue = 0,
  onValueChange,
  max = 5,
  step = 1,
  readOnly = false,
  disabled = false,
  size = "md",
  name,
  className,
  onKeyDown,
  onPointerDown,
  onPointerMove,
  onPointerLeave,
  ...props
}: RatingProps) {
  const reduceMotion = useReducedMotion();
  const [own, setOwn] = React.useState(defaultValue);
  const value = valueProp ?? own;
  const [hover, setHover] = React.useState<number | null>(null);
  // Bumped each time a rating is given, so its stars pop once more.
  const [given, setGiven] = React.useState(0);
  const pressing = React.useRef(false);
  const interactive = !readOnly && !disabled;

  // What the stars show: the pointer's rating while it is over them, else the value. An average
  // is shown to the nearest half star.
  const shown = interactive ? (hover ?? value) : Math.round(value * 2) / 2;

  // The stars between the rating shown before and the new one light in turn, from the old.
  const [cascade, setCascade] = React.useState({ shown, from: shown });
  if (cascade.shown !== shown) setCascade({ shown, from: cascade.shown });

  const commit = (next: number) => {
    const clamped = Math.min(max, Math.max(0, next));
    if (valueProp === undefined) setOwn(clamped);
    if (clamped > 0) setGiven((count) => count + 1);
    playSound("tick");
    onValueChange?.(clamped);
  };

  /** The rating at a point of the row: whole stars, or halves with `step` 0.5. */
  const valueAt = (element: HTMLElement, clientX: number) => {
    const rect = element.getBoundingClientRect();
    const rtl = getComputedStyle(element).direction === "rtl";
    const ratio = (rtl ? rect.right - clientX : clientX - rect.left) / rect.width;
    const raw = Math.ceil((ratio * max) / step) * step;
    return Math.min(max, Math.max(step, raw));
  };

  const label = (rating: number) =>
    rating === 0 ? "No rating" : `${rating} out of ${max} ${max === 1 ? "star" : "stars"}`;

  const stars = Array.from({ length: max }, (_, index) => {
    const position = index + 1;
    const fill = shown >= position ? "full" : shown >= position - 0.5 ? "half" : "empty";
    const lit = fill !== "empty";
    // Lighting runs outwards from the old rating; going out, every star fades at once.
    const delay = lit && shown > cascade.from ? Math.max(0, index - cascade.from) * STAGGER : 0;
    // Only on the stars of the rating, and only when it is given: a new key replays the pop.
    const pops = given > 0 && position <= value && !reduceMotion;
    const icon = SIZES[size];
    return (
      <span
        key={position}
        data-slot="rating-star"
        data-fill={fill}
        className="relative grid place-items-center px-0.5"
      >
        {/* The empty star, always there, under its fill. */}
        <Star size={icon} className="col-start-1 row-start-1 text-consort-fg-subtle" />
        <motion.span
          className="col-start-1 row-start-1 flex text-consort-fg"
          initial={false}
          animate={
            reduceMotion ? { opacity: lit ? 1 : 0 } : { opacity: lit ? 1 : 0, scale: lit ? 1 : 0.6 }
          }
          transition={{ ...LIGHT, delay, opacity: { duration: 0.12, delay } }}
        >
          {/* A rating given pops its stars once, in turn. */}
          <motion.span
            key={given}
            className="flex"
            initial={pops ? { scale: 1.3 } : false}
            animate={{ scale: 1 }}
            transition={{ ...LIGHT, delay: index * STAGGER }}
          >
            {fill === "half" ? (
              <StarHalf size={icon} style={{ clipPath: HALF_CLIP }} className="rtl:-scale-x-100" />
            ) : (
              <StarSolid size={icon} />
            )}
          </motion.span>
        </motion.span>
      </span>
    );
  });

  if (readOnly) {
    return (
      <div
        role="img"
        aria-label={label(shown)}
        data-slot="rating"
        data-readonly=""
        className={cn("inline-flex -mx-0.5", className)}
        {...props}
      >
        {stars}
      </div>
    );
  }

  return (
    <div
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={label(value)}
      aria-disabled={disabled || undefined}
      data-slot="rating"
      data-disabled={disabled ? "" : undefined}
      className={cn(
        "-mx-0.5 inline-flex touch-none rounded-consort-sm outline-none select-none",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-consort-ring",
        interactive ? "cursor-consort-pointer" : "opacity-50",
        className,
      )}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!interactive || event.defaultPrevented) return;
        const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
        const up = ["ArrowUp", rtl ? "ArrowLeft" : "ArrowRight"];
        const down = ["ArrowDown", rtl ? "ArrowRight" : "ArrowLeft"];
        let next: number | null = null;
        if (up.includes(event.key)) next = value + step;
        else if (down.includes(event.key)) next = value - step;
        else if (event.key === "Home") next = step;
        else if (event.key === "End") next = max;
        else if (event.key === "Backspace" || event.key === "Delete" || event.key === "0") next = 0;
        else if (/^[1-9]$/.test(event.key) && Number(event.key) <= max) next = Number(event.key);
        if (next === null) return;
        event.preventDefault();
        setHover(null);
        commit(next);
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        if (!interactive) return;
        // A finger only previews while it slides along the row.
        if (event.pointerType !== "mouse" && !pressing.current) return;
        setHover(valueAt(event.currentTarget, event.clientX));
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        if (!pressing.current) setHover(null);
      }}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (!interactive || event.defaultPrevented || event.button !== 0) return;
        const row = event.currentTarget;
        row.setPointerCapture(event.pointerId);
        pressing.current = true;
        const start = valueAt(row, event.clientX);
        setHover(start);
        const release = (up: PointerEvent) => {
          row.removeEventListener("pointerup", release);
          row.removeEventListener("pointercancel", cancel);
          pressing.current = false;
          const picked = valueAt(row, up.clientX);
          // A press on the rating already given takes it back.
          commit(picked === value && picked === start ? 0 : picked);
          // The stars show the rating given; the next move of the pointer previews again.
          setHover(null);
        };
        const cancel = () => {
          row.removeEventListener("pointerup", release);
          row.removeEventListener("pointercancel", cancel);
          pressing.current = false;
          setHover(null);
        };
        row.addEventListener("pointerup", release);
        row.addEventListener("pointercancel", cancel);
      }}
      {...props}
    >
      {stars}
      {name && <input type="hidden" name={name} value={value} disabled={disabled} />}
    </div>
  );
}
