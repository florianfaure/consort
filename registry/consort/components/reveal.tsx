"use client";

import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@/lib/utils";
import { REVEAL } from "@/registry/consort/lib/motion-presets";

/** The pause between blocks that enter together, in ms, and the most of them that wait. */
const STEP = 70;
const LONGEST_WAIT = 6;

/**
 * Consort's reveal, as CSS variables: the block rises one lift, unblurs and fades in. At rest its
 * `translate` and `filter` are `none`, not zero: a transform or a filter, even a null one, would
 * trap the fixed and sticky things inside it.
 */
const VARS = {
  "--reveal-lift": `${REVEAL.lift}px`,
  "--reveal-blur": `${REVEAL.blur}px`,
  "--reveal-in": `${REVEAL.enter.duration}s`,
  "--reveal-in-ease": `cubic-bezier(${REVEAL.enter.ease.join(", ")})`,
  "--reveal-step": `${STEP}ms`,
} as React.CSSProperties;

/** The blocks that entered during this frame, revealed together on the next, in a cascade. */
const queue = new Set<HTMLElement>();
let flushing = false;

function flush() {
  flushing = false;
  const entering = [...queue].sort((a, b) =>
    a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
  );
  queue.clear();
  entering.forEach((element, index) => {
    element.style.setProperty("--reveal-index", String(Math.min(index, LONGEST_WAIT)));
    element.dataset.revealed = "";
  });
}

function enter(element: HTMLElement) {
  if (element.dataset.revealed !== undefined) return;
  queue.add(element);
  observers?.line.unobserve(element);
  observers?.whole.unobserve(element);
  if (flushing) return;
  flushing = true;
  // A frame in the waiting state first, so a block that just got a box still has a "before".
  requestAnimationFrame(flush);
}

/**
 * Two observers shared by every block, so that blocks entering in the same frame cascade, whoever
 * reports them. The first lets a block in once its top passes a line 10 % above the bottom of the
 * screen: early enough not to pop in under the finger, late enough to be seen. A short block at
 * the very end of the page never reaches that line, so the second lets in a block seen whole.
 */
let observers: { line: IntersectionObserver; whole: IntersectionObserver } | null = null;

function shared() {
  observers ??= {
    line: new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && enter(e.target as HTMLElement)),
      { rootMargin: "0px 0px -10% 0px" },
    ),
    whole: new IntersectionObserver(
      // 0.99, not 1: a ratio measured on sub-pixel boxes can stop just short of whole.
      (entries) =>
        entries.forEach((e) => e.intersectionRatio >= 0.99 && enter(e.target as HTMLElement)),
      { threshold: [0.99] },
    ),
  };
  return observers;
}

export interface RevealProps extends useRender.ComponentProps<"div"> {
  /**
   * When the block comes in. `scroll`: as it scrolls into view, once. `load`: on the first paint,
   * in CSS alone, before any JavaScript runs: for what is on screen as the page opens.
   */
  trigger?: "scroll" | "load";
  /**
   * With `trigger="load"`, its place in the cascade of the first screen: 0 comes first, each
   * next one waits 70 ms more. On scroll, blocks that enter together cascade on their own.
   */
  order?: number;
}

/**
 * A block that comes in as it scrolls into view: it rises a few pixels, unblurs and fades in,
 * with Consort's reveal, once. Blocks that come in together cascade, in the order of the page.
 * What is on screen as the page opens comes in on its first paint instead, with `trigger="load"`.
 *
 * A `div` by default: pass another element with `render`, such as `render={<section />}`.
 */
export function Reveal({
  trigger = "scroll",
  order = 0,
  render,
  ref: forwardedRef,
  className,
  style,
  ...props
}: RevealProps) {
  const ref = React.useRef<HTMLElement>(null);
  const onLoad = trigger === "load";

  React.useEffect(() => {
    const element = ref.current;
    if (onLoad || !element || element.dataset.revealed !== undefined) return;
    const { line, whole } = shared();
    line.observe(element);
    whole.observe(element);
    return () => {
      line.unobserve(element);
      whole.unobserve(element);
      queue.delete(element);
    };
  }, [onLoad]);

  return useRender({
    render,
    ref: forwardedRef ? [ref, forwardedRef] : ref,
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        ...{ "data-slot": "reveal", "data-revealed": onLoad ? "" : undefined },
        style: { ...VARS, ...(onLoad && { "--reveal-index": order }) } as React.CSSProperties,
        className: cn(
          "opacity-0 [translate:0_var(--reveal-lift)] [filter:blur(var(--reveal-blur))]",
          "data-revealed:opacity-100 data-revealed:[translate:none] data-revealed:[filter:none]",
          // On load, the waiting state is the style before the first one, `@starting-style`. It is
          // keyed on `data-revealed` too: it competes with the shown state above, and would lose.
          onLoad &&
            "starting:data-revealed:opacity-0 starting:data-revealed:[translate:0_var(--reveal-lift)] starting:data-revealed:[filter:blur(var(--reveal-blur))]",
          "transition-[opacity,translate,filter] duration-(--reveal-in) ease-(--reveal-in-ease)",
          "delay-[calc(var(--reveal-index,0)*var(--reveal-step))]",
          // Reduced motion: it only fades in.
          "motion-reduce:[translate:none]! motion-reduce:[filter:none]!",
          className,
        ),
      },
      { style, ...props },
    ),
  });
}
