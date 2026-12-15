import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Consort's one way of saying "there's more past this edge", for anything that scrolls: the
 * content fades a little towards the edge, never out, and a band of light blur lies over it,
 * strongest at the edge. Both ease in, so no line shows where they start.
 *
 * The fade is a mask on the element that scrolls, `scrollFadeMask`; the blur is a band over it,
 * `ScrollFade`, placed in the box around it. Neither reads a colour: they work on any surface.
 */

/** How far an edge fades and blurs, in px, once there is that much left to scroll there. */
export const SCROLL_FADE = 24;
/** How much of the content still shows right at the edge. */
const FLOOR = 0.35;
/** The blur at the edge, in px: enough to soften, not to hide. */
const BLUR = 1.5;
/** Where the ramp's stops sit, from the edge inwards, as parts of the fade's length. */
const STOPS = [0, 0.25, 0.5, 0.75, 1];

/**
 * The ramp from one edge: at each stop, how far from the edge and how opaque. `strength` eases
 * from 1 at the edge to 0 inside, squared, so it leaves the edge quickly and lands softly.
 */
function ramp(length: string, alpha: (strength: number) => number, from: "start" | "end") {
  return STOPS.map((stop) => {
    const strength = (1 - stop) ** 2;
    const at = `calc(${length} * ${stop})`;
    const position = from === "start" ? at : `calc(100% - ${at})`;
    return `rgb(0 0 0 / ${+alpha(strength).toFixed(3)}) ${position}`;
  });
}

/**
 * The mask for an element that scrolls along `axis`: each end fades over its own length, a CSS
 * length such as `"24px"`, `"0px"` where there is nothing past it, or a variable that follows the
 * scroll. Give it as `maskImage`; for both axes, join two with a comma and add
 * `maskComposite: "intersect"`.
 */
export function scrollFadeMask(axis: "x" | "y", start: string, end: string) {
  const content = (strength: number) => 1 - (1 - FLOOR) * strength;
  const stops = [...ramp(start, content, "start"), ...ramp(end, content, "end").reverse()];
  return `linear-gradient(to ${axis === "y" ? "bottom" : "right"}, ${stops.join(", ")})`;
}

const EDGES = {
  top: { place: "inset-x-0 top-0", size: "height", direction: "to bottom" },
  bottom: { place: "inset-x-0 bottom-0", size: "height", direction: "to top" },
  left: { place: "inset-y-0 left-0", size: "width", direction: "to right" },
  right: { place: "inset-y-0 right-0", size: "width", direction: "to left" },
} as const;

export interface ScrollFadeProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** The edge it lies on. */
  edge: keyof typeof EDGES;
  /** Whether there is more past that edge: the band fades in and out with it. */
  visible?: boolean;
  /** Its depth, in px. The same as the mask's, `SCROLL_FADE`, by default. */
  size?: number;
}

/**
 * The band of blur over an edge with more past it. Place it in a positioned box around the
 * element that scrolls, after it, and give that element `scrollFadeMask`. It lets the pointer
 * through, and is left out where transparency is to be reduced.
 */
export function ScrollFade({
  edge,
  visible = true,
  size = SCROLL_FADE,
  className,
  style,
  ...props
}: ScrollFadeProps) {
  const { place, size: dimension, direction } = EDGES[edge];
  const stops = STOPS.map((stop) => `rgb(0 0 0 / ${+((1 - stop) ** 2).toFixed(3)}) ${stop * 100}%`);
  return (
    <div
      aria-hidden
      data-slot="scroll-fade"
      data-edge={edge}
      data-visible={visible || undefined}
      className={cn(
        "pointer-events-none absolute z-10 opacity-0 transition-opacity duration-200 ease-consort-out",
        "data-visible:opacity-100 motion-reduce:transition-none",
        "[@media(prefers-reduced-transparency:reduce)]:hidden",
        place,
        className,
      )}
      style={{
        [dimension]: size,
        backdropFilter: `blur(${BLUR}px)`,
        WebkitBackdropFilter: `blur(${BLUR}px)`,
        maskImage: `linear-gradient(${direction}, ${stops.join(", ")})`,
        ...style,
      }}
      {...props}
    />
  );
}

/**
 * For a row that scrolls sideways: which of its edges have more past them, a mask that fades
 * those, and a mouse wheel that scrolls the row (until it reaches its end, then the page takes
 * over again). Give `ref` and `maskImage` to the element that scrolls. The edges are physical,
 * left and right, as the mask is, in either direction of writing.
 */
export function useScrollRow<T extends HTMLElement>() {
  const ref = React.useRef<T>(null);
  const [edges, setEdges] = React.useState({ left: false, right: false });

  React.useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const rtl = () => getComputedStyle(element).direction === "rtl";
    /** How far the row is from its left end, in px, whatever the direction of writing. */
    const position = () => {
      const max = element.scrollWidth - element.clientWidth;
      return { max, at: rtl() ? max + element.scrollLeft : element.scrollLeft };
    };
    const measure = () => {
      const { max, at } = position();
      const left = at > 1;
      const right = at < max - 1;
      setEdges((previous) =>
        previous.left === left && previous.right === right ? previous : { left, right },
      );
    };
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      const { max, at } = position();
      if (max <= 1) return;
      // Down goes towards the end of the line: rightwards, or leftwards in a right-to-left row.
      const step = rtl() ? -event.deltaY : event.deltaY;
      if ((step > 0 && at >= max - 1) || (step < 0 && at <= 1)) return;
      event.preventDefault();
      element.scrollLeft += step;
    };
    // The row and what's in it: a chip that grows changes what is past an edge.
    const resize = new ResizeObserver(measure);
    resize.observe(element);
    for (const child of element.children) resize.observe(child);
    measure();
    element.addEventListener("scroll", measure, { passive: true });
    element.addEventListener("wheel", wheel, { passive: false });
    return () => {
      resize.disconnect();
      element.removeEventListener("scroll", measure);
      element.removeEventListener("wheel", wheel);
    };
  }, []);

  const fade = `${SCROLL_FADE}px`;
  const maskImage = scrollFadeMask("x", edges.left ? fade : "0px", edges.right ? fade : "0px");
  return { ref, edges, maskImage };
}
