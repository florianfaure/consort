"use client";

import * as React from "react";
import { Progress as BaseProgress } from "@base-ui/react/progress";
import { animate } from "motion/react";
import { cn } from "@/lib/utils";

/** How long the fill and the number take to reach a new value, in s. */
const FILL_S = 0.6;
/** The house ease out, as `ease-consort-out`: quick off the mark, settling long. */
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/** The light that crosses the bar and the value once the task is done, in ms. */
const SHINE_MS = 900;

/**
 * The light, a soft band that crosses its element once: a glint of the page's white through the
 * dark ink in light mode; white with a faint glow in dark mode, brighter than the ink. It sits
 * just before its element and moves to just past it. `--shine-width` sets how wide it is.
 */
const SHINE = cn(
  "pointer-events-none absolute inset-0 opacity-0",
  "bg-[linear-gradient(100deg,transparent_calc(50%-var(--shine-width)),var(--shine)_50%,transparent_calc(50%+var(--shine-width)))] bg-size-[250%_100%]",
  "dark:drop-shadow-[0_0_4px_oklch(1_0_0/0.6)] dark:[--shine:oklch(1_0_0)]",
);

export interface ProgressProps extends Omit<
  BaseProgress.Root.Props,
  "className" | "render" | "children"
> {
  /** Classes for the progress: its width, its margins. */
  className?: string;
  /** What is in progress, above the bar, with the value across from it. Without one, pass an `aria-label`. */
  label?: React.ReactNode;
  /** The progress's name when it has no visible label. */
  "aria-label"?: string;
}

/**
 * A progress bar for a task under way: a thin track that fills with the inverse ink as the task
 * advances. With a label, the value sits across from it in the pixel accent font and counts up
 * with the fill. The moment the task is done, a soft light crosses the bar and the value.
 * `value={null}` says the task is under way without saying how far: a band sweeps across the track.
 *
 * Built on Base UI's Progress: the role, the values and their text for assistive tech come from
 * there. The props not listed below go to its Root.
 */
export function Progress({
  className,
  label,
  "aria-label": ariaLabel,
  value,
  min = 0,
  max = 100,
  format,
  locale,
  ...props
}: ProgressProps) {
  const root = React.useRef<HTMLDivElement>(null);
  const complete = value != null && value >= max;
  // The light, the moment the task gets done: not when the bar shows up done.
  const wasComplete = React.useRef(complete);
  React.useEffect(() => {
    const was = wasComplete.current;
    wasComplete.current = complete;
    const element = root.current;
    if (!complete || was || !element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rtl = getComputedStyle(element).direction === "rtl";
    const lights = element.querySelectorAll<HTMLElement>("[data-slot=progress-shine]");
    const animations = Array.from(lights, (light) =>
      light.animate(
        [
          { backgroundPosition: rtl ? "0% 0" : "100% 0", opacity: 1 },
          { backgroundPosition: rtl ? "100% 0" : "0% 0", opacity: 1 },
        ],
        { duration: SHINE_MS, easing: "cubic-bezier(0.45, 0, 0.55, 1)" },
      ),
    );
    return () => animations.forEach((animation) => animation.cancel());
  }, [complete]);

  return (
    <BaseProgress.Root
      ref={root}
      data-slot="progress"
      value={value}
      min={min}
      max={max}
      format={format}
      locale={locale}
      aria-label={ariaLabel}
      className={cn("group/progress flex w-full flex-col gap-3 text-sm text-consort-fg", className)}
      {...props}
    >
      {label != null && (
        <div className="flex items-baseline justify-between gap-4">
          <BaseProgress.Label className="min-w-0 truncate font-medium">{label}</BaseProgress.Label>
          {value != null && (
            <CountingValue
              value={value}
              min={min}
              max={max}
              format={format}
              locale={locale}
              className={cn(
                "font-consort-accent text-consort-fg-muted tabular-nums transition-colors duration-300",
                // Done, the value steps forward.
                "group-data-complete/progress:text-consort-fg",
              )}
            />
          )}
        </div>
      )}

      <BaseProgress.Track
        data-slot="progress-track"
        className={cn(
          // Clipped for the sweeping band only, so the light's glow can spill out of the fill.
          "relative h-1.5 w-full rounded-full group-data-indeterminate/progress:overflow-hidden",
          // A grey a step darker than the borders, as the Slider's track.
          "bg-[color-mix(in_oklch,var(--consort-border),var(--consort-border-strong)_20%)]",
        )}
      >
        <BaseProgress.Indicator
          data-slot="progress-indicator"
          className={cn(
            "absolute inset-y-0 start-0 w-0 bg-consort-bg-inverse",
            // Each new value, the fill glides to it, quick off the mark and settling long.
            "transition-[width] duration-600 ease-consort-out motion-reduce:duration-150",
            "rounded-full group-data-indeterminate/progress:hidden",
          )}
        >
          <span
            aria-hidden
            data-slot="progress-shine"
            className={cn(
              SHINE,
              // Narrower on the long bar than on the short value.
              "rounded-full [--shine-width:4%] [--shine:color-mix(in_oklch,var(--consort-bg)_55%,transparent)]",
            )}
          />
        </BaseProgress.Indicator>
        {value == null ? <Sweep /> : null}
      </BaseProgress.Track>
    </BaseProgress.Root>
  );
}

/**
 * The band that sweeps across the track while the progress can't say how far the task is.
 * Reduced motion: it fills the track and breathes in place.
 */
function Sweep() {
  const band = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const element = band.current;
    if (!element) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm) element.dataset.calm = "";
    const rtl = getComputedStyle(element).direction === "rtl";
    const animation = calm
      ? element.animate([{ opacity: 0.25 }, { opacity: 0.7 }, { opacity: 0.25 }], {
          duration: 2400,
          iterations: Infinity,
          easing: "ease-in-out",
        })
      : // From just before the start of the track to just past its end: the band is 40 % of it.
        element.animate(
          [
            { transform: `translateX(${rtl ? 100 : -100}%)` },
            { transform: `translateX(${rtl ? -250 : 250}%)` },
          ],
          { duration: 1500, iterations: Infinity, easing: "cubic-bezier(0.65, 0, 0.35, 1)" },
        );
    return () => animation.cancel();
  }, []);
  return (
    <div
      ref={band}
      aria-hidden
      data-slot="progress-sweep"
      className="absolute inset-y-0 start-0 w-2/5 rounded-full bg-consort-bg-inverse data-calm:w-full"
    />
  );
}

/**
 * The value as Base UI formats it, a percentage unless `format` says otherwise, counting from the
 * last value to the new one with the fill. The progress lights it up once the task is done. Hidden
 * from assistive tech: the progress announces it.
 */
function CountingValue({
  value,
  min,
  max,
  format,
  locale,
  className,
}: {
  value: number;
  min: number;
  max: number;
  format?: Intl.NumberFormatOptions;
  locale?: Intl.LocalesArgument;
  className?: string;
}) {
  const text = React.useRef<HTMLSpanElement>(null);
  const shine = React.useRef<HTMLSpanElement>(null);
  const clamped = Math.min(Math.max(value, min), max);
  const formatter = React.useMemo(
    () => new Intl.NumberFormat(locale, format ?? { style: "percent" }),
    [locale, format],
  );
  const show = React.useCallback(
    (at: number) => formatter.format(format ? at : max === min ? 0 : (at - min) / (max - min)),
    [formatter, format, min, max],
  );
  const shown = React.useRef(clamped);

  React.useEffect(() => {
    const element = text.current;
    const light = shine.current;
    if (!element || !light) return;
    const write = (label: string) => {
      element.textContent = label;
      light.textContent = label;
    };
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm || shown.current === clamped) {
      shown.current = clamped;
      write(show(clamped));
      return;
    }
    // Whole numbers count in whole numbers.
    const whole = Number.isInteger(clamped) && Number.isInteger(shown.current);
    const controls = animate(shown.current, clamped, {
      duration: FILL_S,
      ease: EASE_OUT,
      onUpdate: (at) => {
        shown.current = at;
        write(show(whole ? Math.round(at) : at));
      },
    });
    return () => controls.stop();
  }, [clamped, show]);

  return (
    <span aria-hidden data-slot="progress-value" className={cn("relative", className)}>
      <span ref={text}>{show(clamped)}</span>
      {/* The light: the same text on top, painted by a bright band only where it crosses. */}
      <span
        ref={shine}
        data-slot="progress-shine"
        className={cn(
          SHINE,
          "bg-clip-text text-transparent [--shine-width:15%] [--shine:color-mix(in_oklch,var(--consort-bg)_75%,transparent)]",
        )}
      >
        {show(clamped)}
      </span>
    </span>
  );
}
