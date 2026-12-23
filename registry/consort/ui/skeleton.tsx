"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { REVEAL } from "@/registry/consort/lib/motion-presets";

/** One crossing of the light and the rest before the next, in ms. */
const WAVE_MS = 2200;
/** The share of it the light spends crossing; it rests the remainder. */
const CROSSING = 0.7;
/** One breath, under reduced motion, in ms. */
const BREATH_MS = 2400;

const curve = (ease: readonly number[]) => `cubic-bezier(${ease.join(", ")})`;

/** The content comes in with Consort's reveal, in place; the placeholder leaves fast. */
const CONTENT_REVEAL = {
  "--reveal-blur": `${REVEAL.blur}px`,
  "--reveal-in": `${REVEAL.enter.duration}s`,
  "--reveal-in-ease": curve(REVEAL.enter.ease),
  "--reveal-out": `${REVEAL.exit.duration}s`,
  "--reveal-out-ease": curve(REVEAL.exit.ease),
} as React.CSSProperties;

/** The placeholder's grey: between the muted surface and the borders, so it shows on the page. */
const PLACEHOLDER =
  "[--skeleton:color-mix(in_oklch,var(--consort-bg-muted),var(--consort-border))] bg-(--skeleton)";

/** One step of the pixel light, from 1 to 4: a quarter of the peak each, in the page's ink. */
const step = (n: number) =>
  `color-mix(in oklch, var(--consort-fg) calc(var(--skeleton-peak) * ${n * 25}%), transparent)`;

/**
 * The light: a band of pixels, the PixelGlow's size, 2 px squares 1 px apart cut by a mask, lit in
 * four steps from the band's edges to its middle. The band is laid out on the viewport rather than
 * on the block (`background-attachment: fixed`), so every skeleton on the page shows its own slice
 * of one band. It sits just before the viewport at 100 % and just past it at 0 %.
 */
const PIXEL_LIGHT: React.CSSProperties = {
  backgroundImage: `linear-gradient(90deg, transparent 44%, ${step(1)} 44% 46%, ${step(2)} 46% 48%, ${step(3)} 48% 49.25%, ${step(4)} 49.25% 50.75%, ${step(3)} 50.75% 52%, ${step(2)} 52% 54%, ${step(1)} 54% 56%, transparent 56%)`,
  backgroundAttachment: "fixed",
  backgroundRepeat: "no-repeat",
  backgroundSize: "250% 100%",
  backgroundPosition: "0% 0",
  maskImage:
    "linear-gradient(90deg, #000 2px, transparent 2px), linear-gradient(#000 2px, transparent 2px)",
  maskSize: "3px 3px",
  maskComposite: "intersect",
};

function PixelLight({ ref }: { ref: React.Ref<HTMLSpanElement> }) {
  return (
    <span
      ref={ref}
      aria-hidden
      data-slot="skeleton-pixels"
      style={PIXEL_LIGHT}
      className="pointer-events-none absolute inset-0 rounded-[inherit] [--skeleton-peak:0.14] dark:[--skeleton-peak:0.22]"
    />
  );
}

/**
 * Runs the light across a placeholder while `active`. Every placeholder starts its loop at the
 * same instant of the page's clock, so the band crosses them all at once, as one wave. Reduced
 * motion: the pixels breathe in place, a shade lighter and back.
 */
function useWave(ref: React.RefObject<HTMLElement | null>, active: boolean) {
  React.useEffect(() => {
    const element = ref.current;
    if (!active || !element) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rtl = getComputedStyle(element).direction === "rtl";
    const [from, to] = rtl ? ["0% 0", "100% 0"] : ["100% 0", "0% 0"];
    const animation = calm
      ? element.animate(
          [
            { backgroundColor: "var(--skeleton)" },
            {
              backgroundColor: "color-mix(in oklch, var(--skeleton), var(--consort-bg) 55%)",
            },
            { backgroundColor: "var(--skeleton)" },
          ],
          { duration: BREATH_MS, iterations: Infinity, easing: "ease-in-out" },
        )
      : element.animate(
          [
            { backgroundPosition: from, easing: "cubic-bezier(0.45, 0, 0.55, 1)" },
            { backgroundPosition: to, offset: CROSSING },
            { backgroundPosition: to },
          ],
          { duration: WAVE_MS, iterations: Infinity },
        );
    // The page's clock, not this block's mount: a block that shows up late joins the wave.
    animation.startTime = 0;
    return () => animation.cancel();
  }, [ref, active]);
}

export interface SkeletonProps extends Omit<React.ComponentProps<"div">, "children"> {
  /**
   * The content to stand in for. While `loading`, the placeholder takes its exact shape; once
   * loaded, the content comes in. Without it, the skeleton is a block shaped by `className`.
   */
  children?: React.ReactNode;
  /** With children: whether the content is still loading. */
  loading?: boolean;
}

/**
 * A placeholder for content on its way: a grey block where a band of pixels lights up as it
 * passes. One band crosses every skeleton on the page at once, as a single wave.
 *
 * Alone, it is a block: give it a size and a shape with `className`, such as `h-4 w-40` for a line
 * of text or `size-10 rounded-full` for an avatar. Around content, it takes that content's shape
 * while `loading`, and the content unblurs and fades in once loaded.
 */
export function Skeleton({ children, loading = true, className, style, ...props }: SkeletonProps) {
  const pixels = React.useRef<HTMLSpanElement>(null);
  const wrapping = children !== undefined;
  useWave(pixels, !wrapping || loading);

  if (!wrapping) {
    return (
      <div
        aria-hidden
        data-slot="skeleton"
        style={style}
        className={cn(PLACEHOLDER, "relative rounded-consort-md", className)}
        {...props}
      >
        <PixelLight ref={pixels} />
      </div>
    );
  }

  return (
    <div
      data-slot="skeleton"
      data-loading={loading ? "" : undefined}
      aria-busy={loading || undefined}
      style={{ ...CONTENT_REVEAL, ...style }}
      className={cn("group/skeleton relative w-fit max-w-full rounded-consort-sm", className)}
      {...props}
    >
      {/* The content, laid out from the start so the placeholder takes its shape. */}
      <div
        inert={loading}
        aria-hidden={loading || undefined}
        className={cn(
          "transition-[opacity,filter] duration-(--reveal-in) ease-(--reveal-in-ease)",
          "group-data-loading/skeleton:opacity-0 group-data-loading/skeleton:blur-(--reveal-blur)",
          "motion-reduce:group-data-loading/skeleton:blur-none",
        )}
      >
        {children}
      </div>
      <div
        aria-hidden
        data-slot="skeleton-placeholder"
        className={cn(
          PLACEHOLDER,
          "pointer-events-none absolute inset-0 rounded-[inherit] opacity-0",
          "transition-opacity duration-(--reveal-out) ease-(--reveal-out-ease)",
          "group-data-loading/skeleton:opacity-100",
        )}
      >
        <PixelLight ref={pixels} />
      </div>
    </div>
  );
}
