"use client";

import * as React from "react";
import { Slider as BaseSlider } from "@base-ui/react/slider";
import { cn } from "@/lib/utils";
import { playSound } from "@/registry/consort/lib/sounds";
import { REVEAL } from "@/registry/consort/lib/motion-presets";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

/** A slider with this many steps or fewer shows a pixel notch at each one. */
const MAX_TICKS = 10;
/** How far a pointer travels after a press before the thumb stops springing and follows it, in px. */
const DRAG_THRESHOLD = 3;
/** The most the thumb and the track give when a drag pulls past either end, in px. */
const ELASTIC_LIMIT = 6;
/** How long the thumb takes to land, in ms. */
const GLIDE_MS = 500;
/** How far past its value the thumb goes as it lands: soft, a hair past and back. */
const BOUNCE = 0.15;

const curve = (ease: readonly number[]) => `cubic-bezier(${ease.join(", ")})`;

/**
 * A spring as a CSS easing: a damped spring that starts still and settles by the end of the
 * curve, sampled into `linear()`. `bounce` is how far past the value it goes, from 0, none, to
 * about 0.4, lively.
 */
function springEasing(bounce: number) {
  const damping = Math.min(Math.max(1 - bounce, 0.05), 1);
  const points: number[] = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    let x: number;
    if (damping >= 1) {
      // Critically damped: no overshoot, settled within 0.1 % at the end.
      const w = 9.23;
      x = 1 - (1 + w * t) * Math.exp(-w * t);
    } else {
      const w = Math.log(1000) / damping;
      const wd = w * Math.sqrt(1 - damping * damping);
      x =
        1 -
        Math.exp(-damping * w * t) *
          (Math.cos(wd * t) + (damping / Math.sqrt(1 - damping * damping)) * Math.sin(wd * t));
    }
    points.push(i === 40 ? 1 : Math.round(x * 1000) / 1000);
  }
  return `linear(${points.join(", ")})`;
}

/** iOS's rubber band, as on the Switch: follows the pull at first, then resists, never past the limit. */
function rubberBand(distance: number) {
  return (1 - 1 / ((distance * 0.55) / ELASTIC_LIMIT + 1)) * ELASTIC_LIMIT;
}

/**
 * Consort's reveal for content anchored to a trigger, at the scale of a small bubble: it rises
 * 4 px away from the thumb, unblurs and fades in, and leaves faster, sinking back towards it.
 * Passed to CSS as variables, read by the bubble's transitions.
 */
const BUBBLE_REVEAL = {
  "--reveal-lift": `${REVEAL.lift / 2}px`,
  "--reveal-gone": `${REVEAL.lift / 4}px`,
  "--reveal-blur": `${REVEAL.blur / 2}px`,
  "--reveal-in": `${REVEAL.enter.duration}s`,
  "--reveal-in-ease": curve(REVEAL.enter.ease),
  "--reveal-out": `${REVEAL.exit.duration}s`,
  "--reveal-out-ease": curve(REVEAL.exit.ease),
} as React.CSSProperties;

/** The Tooltip's pixel corners, one step smaller: two 2 px steps at each corner. */
const PIXEL_CORNERS =
  "polygon(4px 0, calc(100% - 4px) 0, calc(100% - 4px) 2px, calc(100% - 2px) 2px, calc(100% - 2px) 4px, 100% 4px, 100% calc(100% - 4px), calc(100% - 2px) calc(100% - 4px), calc(100% - 2px) calc(100% - 2px), calc(100% - 4px) calc(100% - 2px), calc(100% - 4px) 100%, 4px 100%, 4px calc(100% - 2px), 2px calc(100% - 2px), 2px calc(100% - 4px), 0 calc(100% - 4px), 0 4px, 2px 4px, 2px 2px, 4px 2px)";

/**
 * When the bubble shows: while the thumb is dragged or has the keyboard focus, and under a
 * mouse. A tap has no hover, and would leave it stuck open.
 */
const BUBBLE_SHOWN = cn(
  "group-[:is([data-dragging],:has(:focus-visible))]/thumb:block",
  "group-[:is([data-dragging],:has(:focus-visible))]/thumb:translate-y-0",
  "group-[:is([data-dragging],:has(:focus-visible))]/thumb:opacity-100",
  "group-[:is([data-dragging],:has(:focus-visible))]/thumb:blur-none",
  "group-[:is([data-dragging],:has(:focus-visible))]/thumb:duration-(--reveal-in)",
  "group-[:is([data-dragging],:has(:focus-visible))]/thumb:ease-(--reveal-in-ease)",
  "starting:group-[:is([data-dragging],:has(:focus-visible))]/thumb:translate-y-(--reveal-lift)",
  "starting:group-[:is([data-dragging],:has(:focus-visible))]/thumb:opacity-0",
  "starting:group-[:is([data-dragging],:has(:focus-visible))]/thumb:blur-(--reveal-blur)",
  "[@media(hover:hover)]:group-hover/thumb:block",
  "[@media(hover:hover)]:group-hover/thumb:translate-y-0",
  "[@media(hover:hover)]:group-hover/thumb:opacity-100",
  "[@media(hover:hover)]:group-hover/thumb:blur-none",
  "[@media(hover:hover)]:group-hover/thumb:duration-(--reveal-in)",
  "[@media(hover:hover)]:group-hover/thumb:ease-(--reveal-in-ease)",
  "starting:[@media(hover:hover)]:group-hover/thumb:translate-y-(--reveal-lift)",
  "starting:[@media(hover:hover)]:group-hover/thumb:opacity-0",
  "starting:[@media(hover:hover)]:group-hover/thumb:blur-(--reveal-blur)",
);

type Value = number | readonly number[];

export interface SliderProps<V extends Value = Value> extends Omit<
  BaseSlider.Root.Props<V>,
  "className" | "render" | "children"
> {
  /** Classes for the slider: its width, its margins. */
  className?: string;
  /** The label, above the track, with the value across from it. Without one, pass an `aria-label`. */
  label?: React.ReactNode;
  /** The slider's name when it has no visible label. */
  "aria-label"?: string;
}

/**
 * A slider: a thin track that fills with the inverse ink up to a light thumb. Pass an array as
 * the value and it becomes a range, with a thumb at each end.
 *
 * The thumb springs to where the track is pressed and to each keyboard step, a little past the
 * value and back, and follows a drag as is; pulled past either end, it gives a few pixels on a
 * rubber band and the track stretches with it. Under the pointer, the track thickens a little,
 * the thumb grows, and pixels light up on the track around the cursor. With a label, the
 * value sits across from it in the pixel accent font; without one, a bubble rises above the
 * thumb with it while it is hovered, dragged or focused. With ten steps or fewer, each step is a
 * pixel notch in the track.
 *
 * Built on Base UI's Slider: the arrow keys, Page Up and Down, Home and End, forms and a Base
 * UI Field work as they do there. The props not listed below go to its Root.
 */
export function Slider<V extends Value = Value>({
  className,
  label,
  "aria-label": ariaLabel,
  min = 0,
  max = 100,
  step = 1,
  ...props
}: SliderProps<V>) {
  /**
   * The thumb and the fill land on this spring, as the Segmented Control's thumb does: a little
   * past the value, then back. One timing for both, so the fill never parts from the thumb. A
   * drag needs none: they follow the pointer as is.
   */
  const glide = React.useMemo(() => `${GLIDE_MS}ms ${springEasing(BOUNCE)}`, []);
  const control = React.useRef<HTMLDivElement>(null);

  /**
   * Pulled past either end, the thumb follows a little, on a rubber band, and the track stretches
   * with it: set as variables on the control, read by the thumb's and the track's transforms.
   */
  const pull = (by: number) => {
    const element = control.current;
    if (!element) return;
    const width = element.offsetWidth || 1;
    element.style.setProperty("--pull-start", `${Math.min(by, 0)}px`);
    element.style.setProperty("--pull-end", `${Math.max(by, 0)}px`);
    element.style.setProperty("--stretch", `${1 + Math.abs(by) / width}`);
    element.style.setProperty("--stretch-from", by < 0 ? "right" : "left");
  };
  // Base UI counts a press on the track as the start of a drag. The thumb springs to a press,
  // and only follows the pointer as is once it has really moved.
  const [moving, setMoving] = React.useState(false);
  const stopListening = React.useRef<(() => void) | null>(null);
  React.useEffect(() => () => stopListening.current?.(), []);
  const watchPress = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    stopListening.current?.();
    const { pointerId, clientX, clientY } = event;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let moved = false;
    const onMove = (move: PointerEvent) => {
      if (move.pointerId !== pointerId) return;
      if (!moved && Math.hypot(move.clientX - clientX, move.clientY - clientY) < DRAG_THRESHOLD) {
        return;
      }
      moved = true;
      setMoving(true);
      const box = control.current?.getBoundingClientRect();
      if (!box || calm || props.disabled) return;
      const past =
        move.clientX > box.right ? move.clientX - box.right : Math.min(move.clientX - box.left, 0);
      pull(Math.sign(past) * rubberBand(Math.abs(past)));
    };
    const onEnd = (end: PointerEvent) => {
      if (end.pointerId !== pointerId) return;
      setMoving(false);
      // Let go, the thumb and the track spring back.
      pull(0);
      stopListening.current?.();
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onEnd);
    window.addEventListener("pointercancel", onEnd);
    stopListening.current = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onEnd);
      window.removeEventListener("pointercancel", onEnd);
      stopListening.current = null;
    };
  };

  const initial = props.value ?? props.defaultValue;
  const thumbs = Array.isArray(initial) ? initial.length : 1;

  // The notches, inside the track: none at the ends, where the thumb sits over them.
  const steps = (max - min) / step;
  const ticks =
    Number.isInteger(steps) && steps > 1 && steps <= MAX_TICKS
      ? Array.from({ length: steps - 1 }, (_, i) => ((i + 1) / steps) * 100)
      : [];

  // A tick for each notch passed, or, on a fine slider, for each tenth of its range: a drag
  // clicks along like a dial, never buzzing. A key or a press on the track always ticks.
  const detents = ticks.length > 0 ? steps : 10;
  const lastDetent = React.useRef<string | null>(null);
  const tickFor = (value: number | readonly number[], reason: string) => {
    const detent = (Array.isArray(value) ? value : [value])
      .map((v: number) => Math.round(((v - min) / (max - min)) * detents))
      .join();
    const step = reason === "keyboard" || reason === "track-press";
    if (step || (lastDetent.current !== null && detent !== lastDetent.current)) playSound("tick");
    lastDetent.current = detent;
  };

  return (
    <BaseSlider.Root
      data-slot="slider"
      min={min}
      max={max}
      step={step}
      className={cn(
        "group/slider flex w-full flex-col gap-3 text-sm text-consort-fg",
        "data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className,
      )}
      {...props}
      onValueChange={(value, details) => {
        tickFor(value, details.reason);
        props.onValueChange?.(value, details);
      }}
      data-moving={moving || undefined}
      // Heard on the way down, so a press anywhere in the slider counts, and its own
      // `onPointerDown` stays yours.
      onPointerDownCapture={watchPress}
    >
      {label != null && (
        <div className="flex items-baseline justify-between gap-4">
          <BaseSlider.Label className="font-medium">{label}</BaseSlider.Label>
          {/* The value, read by the thumb itself: hidden here so it isn't read twice. */}
          <BaseSlider.Value
            aria-hidden
            className={cn(
              "font-consort-accent text-consort-fg-muted tabular-nums transition-colors duration-200",
              // While the thumb is dragged or focused, the value steps forward.
              "group-data-dragging/slider:text-consort-fg group-has-[:focus-visible]/slider:text-consort-fg",
            )}
          >
            {(formatted) => formatted.join(" – ")}
          </BaseSlider.Value>
        </div>
      )}

      <BaseSlider.Control
        ref={control}
        style={{ "--glide": glide } as React.CSSProperties}
        className={cn(
          "relative flex h-5 w-full cursor-consort-pointer touch-none items-center select-none",
          "group-data-disabled/slider:cursor-not-allowed",
          // White, the ink the track's pixels take: they are blended by difference.
          "text-[oklch(1_0_0)]",
          // A taller invisible target than the track, for a finger.
          "before:absolute before:inset-x-0 before:-inset-y-2.5 before:content-['']",
        )}
      >
        <BaseSlider.Track
          className={cn(
            "relative h-1 w-full rounded-full",
            // A see-through grey, as the Switch's track: a step off any ground, a raised panel's too.
            "bg-[color-mix(in_oklch,var(--consort-border-strong)_35%,transparent)]",
            // Under the pointer or a drag, it thickens a little: scaled, not resized, so it grows
            // smoothly instead of a pixel at a time. Pulled past an end, it stretches that way, and
            // springs back when let go.
            "origin-(--stretch-from) [transform:scaleX(var(--stretch,1))]",
            "[transition:scale_300ms_var(--consort-ease-out),transform_var(--glide)]",
            "group-data-moving/slider:[transition:scale_300ms_var(--consort-ease-out)] motion-reduce:transition-none",
            "[@media(hover:hover)]:group-[:hover:not([data-disabled])]/slider:scale-y-150 group-data-dragging/slider:scale-y-150",
          )}
        >
          <BaseSlider.Indicator
            className={cn(
              "rounded-full bg-consort-bg-inverse",
              // It lands with the thumb, on the spring, except under a drag.
              "[transition:width_var(--glide),inset-inline-start_var(--glide)]",
              "group-data-moving/slider:transition-none motion-reduce:transition-none",
            )}
          />
          {/* Each step, a 2 px pixel in the page's colour: a notch through the track and the fill. */}
          {ticks.map((at) => (
            <span
              key={at}
              aria-hidden
              style={{ insetInlineStart: `${at}%` }}
              className="pointer-events-none absolute top-1/2 size-0.5 -translate-x-1/2 -translate-y-1/2 bg-consort-bg"
            />
          ))}
        </BaseSlider.Track>

        {/* Pixels under the pointer, as on every surface you hover and press, lit on the track
         * itself: two rows of 2 px pixels along its middle. White, blended by difference, so they
         * invert what they cross: light on the fill, dark on the rest, in light and dark alike.
         * They answer the whole target, not just the line. */}
        <PixelGlow
          strength={0.55}
          className="inset-x-0 inset-y-auto top-1/2 z-0 h-[5px] w-full -translate-y-1/2 rounded-full mix-blend-difference group-data-disabled/slider:hidden"
        />

        {Array.from({ length: thumbs }, (_, index) => (
          <BaseSlider.Thumb
            key={index}
            index={index}
            // Named by the label, or by `aria-label`. In a range, Base UI adds which end it is.
            aria-label={ariaLabel}
            // Past an end, it follows the pull: the first thumb at the start, the last at the end.
            style={{
              transform: `translateX(${
                thumbs === 1
                  ? "calc(var(--pull-start, 0px) + var(--pull-end, 0px))"
                  : index === 0
                    ? "var(--pull-start, 0px)"
                    : "var(--pull-end, 0px)"
              })`,
            }}
            className={cn(
              "group/thumb size-5 rounded-full",
              // Always a light thumb, as on the Switch: the inverse ink, lifted to 0.92 lightness
              // at least, with a hairline and a soft shadow to stand off the fill.
              "bg-[oklch(from_var(--consort-fg-inverse)_max(l,0.92)_c_h)]",
              "shadow-[0_0_0_1px_color-mix(in_oklch,var(--consort-border-strong)_35%,transparent),var(--consort-shadow-sm)]",
              // It lands on the spring at a press on the track and at each key, and grows on it
              // under the pointer, one timing in and out. Under a drag it follows as is.
              "[transition:inset-inline-start_var(--glide),transform_var(--glide),scale_400ms_var(--consort-ease-spring),outline-offset_200ms_var(--consort-ease-out),outline-color_200ms_var(--consort-ease-out)]",
              "group-data-moving/slider:[transition:scale_400ms_var(--consort-ease-spring),outline-offset_200ms_var(--consort-ease-out),outline-color_200ms_var(--consort-ease-out)]",
              "[@media(hover:hover)]:hover:not-data-disabled:scale-110 data-dragging:scale-110",
              // The focus ring closes in from further out as it appears, as on the Switch.
              "outline-2 outline-offset-4 outline-transparent has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-consort-ring",
              // A larger invisible hit area, for a finger.
              "after:absolute after:-inset-2 after:rounded-full after:content-['']",
              "motion-reduce:[transition:outline-offset_200ms,outline-color_200ms]!",
            )}
          >
            {/* Without a label, the value rises above the thumb; with one, it is in the label row,
             * and a bubble would cover it at either end. Hidden from assistive tech: the input
             * announces the value. */}
            {label == null && (
              <span
                aria-hidden
                style={BUBBLE_REVEAL}
                className={cn(
                  "pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2",
                  // The shadow, as a filter that composes with the blur: the clipped bubble
                  // can't carry it.
                  "drop-shadow-[0_0_8px_oklch(0_0_0/0.1)]",
                  // Hidden, it leaves faster, still rising; shown, it rises in.
                  "hidden translate-y-(--reveal-gone) opacity-0 blur-(--reveal-blur)",
                  "transition-[display,opacity,translate,filter] transition-discrete duration-(--reveal-out) ease-(--reveal-out-ease)",
                  BUBBLE_SHOWN,
                  "motion-reduce:translate-y-0! motion-reduce:blur-none!",
                )}
              >
                <span
                  style={{ clipPath: PIXEL_CORNERS }}
                  className="block bg-consort-bg-raised px-2 py-0.5 font-consort-accent text-sm whitespace-nowrap text-consort-fg tabular-nums"
                >
                  <BaseSlider.Value>{(formatted) => formatted[index]}</BaseSlider.Value>
                </span>
              </span>
            )}
          </BaseSlider.Thumb>
        ))}
      </BaseSlider.Control>
    </BaseSlider.Root>
  );
}
