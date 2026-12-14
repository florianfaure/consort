"use client";

import * as React from "react";
import { Meter as BaseMeter } from "@base-ui/react/meter";
import { cn } from "@/lib/utils";

type Tone = "neutral" | "positive" | "warning" | "negative";

/** A segment's side and the gap after it, in px: the meter fits as many as its width holds. */
const SEGMENT = 6;
const GAP = 2;
/** Before the meter is measured, and on the server. */
const DEFAULT_SEGMENTS = 32;
/** The delay between two segments lighting up, in ms, and the longest a cascade may take. */
const STAGGER_MS = 18;
const CASCADE_MAX_MS = 360;

/** Each tone's ink, on the lit segments and on the value. */
const TONES: Record<Tone, { segment: string; value: string }> = {
  neutral: { segment: "bg-consort-bg-inverse", value: "text-consort-fg-muted" },
  positive: { segment: "bg-consort-positive", value: "text-consort-fg-positive" },
  warning: { segment: "bg-consort-warning", value: "text-consort-fg-warning" },
  negative: { segment: "bg-consort-negative", value: "text-consort-fg-negative" },
};

/**
 * The tone of a value, as a browser's `<meter>` reads it. `low` and `high` cut the range into
 * three regions; the one that holds `optimum` is the good one. A value in the next region is a
 * warning, in the far one negative. In the good region it is positive when that region is the
 * top of the range: more is better, and getting there is a success, as for a password's
 * strength. Otherwise it is neutral: a disk that is nearly empty is calm, not a success.
 */
export function meterTone(
  value: number,
  {
    min,
    max,
    low,
    high,
    optimum,
  }: { min: number; max: number; low?: number; high?: number; optimum?: number },
): Tone {
  if (low === undefined && high === undefined) return "neutral";
  const lo = Math.max(min, Math.min(low ?? min, max));
  const hi = Math.min(max, Math.max(high ?? max, lo));
  const region = (at: number) => (at < lo ? 0 : at > hi ? 2 : 1);
  const best = region(optimum ?? (min + max) / 2);
  const distance = Math.abs(region(value) - best);
  if (distance === 0) return best === region(max) ? "positive" : "neutral";
  return distance === 1 ? "warning" : "negative";
}

/**
 * How many of `count` segments a value lights. A value above the minimum lights one at least,
 * and one under the maximum leaves one out, so neither looks empty or full when it isn't.
 */
function litSegments(value: number, min: number, max: number, count: number) {
  const ratio = max === min ? 0 : Math.min(Math.max((value - min) / (max - min), 0), 1);
  if (ratio <= 0) return 0;
  if (ratio >= 1) return count;
  return Math.min(Math.max(Math.round(ratio * count), 1), count - 1);
}

/** How many segments fit in the meter's width, updated as it resizes. */
function useSegmentCount(track: React.RefObject<HTMLDivElement | null>) {
  const [count, setCount] = React.useState(DEFAULT_SEGMENTS);
  React.useEffect(() => {
    const element = track.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width;
      setCount(Math.max(4, Math.floor((width + GAP) / (SEGMENT + GAP))));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [track]);
  return count;
}

export interface MeterProps extends Omit<
  BaseMeter.Root.Props,
  "className" | "render" | "children"
> {
  /** Classes for the meter: its width, its margins. */
  className?: string;
  /** What it measures, above the gauge, with the value across from it. Without one, pass an `aria-label`. */
  label?: React.ReactNode;
  /** The meter's name when it has no visible label. */
  "aria-label"?: string;
  /** Under this, the value is in the low region. */
  low?: number;
  /** Over this, the value is in the high region. */
  high?: number;
  /**
   * The best value: its region is the good one. `0` when less is better, such as storage used;
   * `max` when more is better, such as a password's strength.
   */
  optimum?: number;
}

/**
 * A gauge for a value within a known range: storage used, a quota, a password's strength. A row
 * of segments lights up to the value, and the value sits across from the label in the pixel
 * accent. With `low`, `high` and `optimum`, as on a browser's `<meter>`, it turns to the warning
 * ink out of the good region, and to the negative one at the far end. When the value changes,
 * the segments light up or go out one after another, from the old value to the new.
 *
 * For a task under way, use the Progress. Built on Base UI's Meter: the role, the values and
 * their text for assistive tech come from there.
 */
export function Meter({
  className,
  label,
  "aria-label": ariaLabel,
  value,
  min = 0,
  max = 100,
  low,
  high,
  optimum,
  getAriaValueText,
  ...props
}: MeterProps) {
  const track = React.useRef<HTMLDivElement>(null);
  const count = useSegmentCount(track);
  const lit = litSegments(value, min, max, count);
  const tone = meterTone(value, { min, max, low, high, optimum });

  // The value the last change came from: the cascade runs from there. Adjusted during render,
  // not in an effect, so it starts on the frame the value changes. A resize changes how many
  // segments are lit without cascading, and so does the first render.
  const [change, setChange] = React.useState({ value, from: value });
  if (change.value !== value) setChange({ value, from: change.value });
  const previous = litSegments(change.value === value ? change.from : value, min, max, count);
  const step = Math.min(STAGGER_MS, CASCADE_MAX_MS / Math.max(1, Math.abs(lit - previous)));

  return (
    <BaseMeter.Root
      data-slot="meter"
      data-tone={tone}
      value={value}
      min={min}
      max={max}
      aria-label={ariaLabel}
      getAriaValueText={getAriaValueText}
      className={cn("flex w-full flex-col gap-3 text-sm text-consort-fg", className)}
      {...props}
    >
      {label != null && (
        <div className="flex items-baseline justify-between gap-4">
          <BaseMeter.Label className="min-w-0 truncate font-medium">{label}</BaseMeter.Label>
          <BaseMeter.Value
            className={cn(
              "shrink-0 font-consort-accent tabular-nums transition-colors duration-300",
              TONES[tone].value,
            )}
          >
            {/* What assistive tech reads, when the meter says it in words: "38 of 50 GB", "Strong". */}
            {(formatted, at) => (getAriaValueText ? getAriaValueText(formatted, at) : formatted)}
          </BaseMeter.Value>
        </div>
      )}
      <BaseMeter.Track
        ref={track}
        data-slot="meter-track"
        className="flex h-1.5 w-full gap-(--meter-gap)"
        style={{ "--meter-gap": `${GAP}px` } as React.CSSProperties}
      >
        {Array.from({ length: count }, (_, index) => {
          const on = index < lit;
          // Segments that change light up, or go out, one after another from the old value.
          const changed = on !== index < previous;
          const order = lit > previous ? index - previous : previous - 1 - index;
          return (
            <span
              key={index}
              aria-hidden
              data-slot="meter-segment"
              data-lit={on ? "" : undefined}
              style={changed ? { transitionDelay: `${Math.round(order * step)}ms` } : undefined}
              className={cn(
                "h-full min-w-0 flex-1 rounded-[1.5px]",
                // A grey a step darker than the borders, as the Progress's track.
                "bg-[color-mix(in_oklch,var(--consort-border),var(--consort-border-strong)_20%)]",
                "transition-colors duration-200 ease-consort-out",
                "motion-reduce:delay-0! motion-reduce:duration-150",
                on && TONES[tone].segment,
              )}
            />
          );
        })}
      </BaseMeter.Track>
    </BaseMeter.Root>
  );
}
