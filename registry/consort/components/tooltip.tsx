"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Kbd, shortcutKeys } from "@/registry/consort/ui/kbd";

type Side = "top" | "right" | "bottom" | "left";

/** How long `delay="long"` waits before opening, in ms. Closing is always immediate. */
const LONG_DELAY_MS = 1000;
/**
 * The entrance spring: a short overshoot of about 4%, then it settles. A CSS `linear()` curve,
 * so the bubble needs no animation library.
 */
const SPRING_POP =
  "linear(0, 0.047, 0.16, 0.303, 0.454, 0.594, 0.717, 0.818, 0.897, 0.955, 0.995, 1.02, 1.034, 1.039, 1.039, 1.036, 1.031, 1.025, 1.019, 1.014, 1.009, 1.006, 1.003, 1.001, 1)";
/** Pixel corners: three 2 px steps at each corner, following the bubble as its width changes. */
const PIXEL_CORNERS =
  "polygon(6px 0, calc(100% - 6px) 0, calc(100% - 6px) 2px, calc(100% - 4px) 2px, calc(100% - 4px) 4px, calc(100% - 2px) 4px, calc(100% - 2px) 6px, 100% 6px, 100% calc(100% - 6px), calc(100% - 2px) calc(100% - 6px), calc(100% - 2px) calc(100% - 4px), calc(100% - 4px) calc(100% - 4px), calc(100% - 4px) calc(100% - 2px), calc(100% - 6px) calc(100% - 2px), calc(100% - 6px) 100%, 6px 100%, 6px calc(100% - 2px), 4px calc(100% - 2px), 4px calc(100% - 4px), 2px calc(100% - 4px), 2px calc(100% - 6px), 0 calc(100% - 6px), 0 6px, 2px 6px, 2px 4px, 4px 4px, 4px 2px, 6px 2px)";

export interface TooltipProps {
  /**
   * The bubble's text. Without `descriptionId`, it repeats the accessible name of the control
   * (its `aria-label`), so the bubble is hidden from assistive tech and nothing is read twice.
   * With `descriptionId`, it is a sentence that describes the control.
   */
  label: string;
  /** A keyboard shortcut, shown after the label in a quieter ink. */
  shortcut?: string;
  /** The side of the control the bubble sits on. It doesn't flip. */
  side?: Side;
  /** `none` opens on hover or focus at once; `long` waits a second, for descriptions. */
  delay?: "none" | "long";
  /**
   * Opens the bubble without hover or focus, on top of its own triggers: for a confirmation
   * such as "Copied!", which a finger would otherwise never see. It only opens, never closes.
   */
  forceVisible?: boolean;
  /**
   * Makes the bubble a description: it takes this `id`, and you set `aria-describedby` to it
   * on your control. Its text then wraps under 256 px.
   */
  descriptionId?: string;
  /** The control the bubble describes, usually an icon-only button. */
  children: React.ReactNode;
}

/** A word of the bubble and its number: the key that remounts its node on every swap. */
type Word = { text: string; shortcut?: string; id: number };

const PLACEMENT: Record<Side, string> = {
  top: "-translate-x-1/2 origin-bottom pb-2",
  bottom: "-translate-x-1/2 origin-top pt-2",
  right: "-translate-y-1/2 origin-left pl-2",
  left: "-translate-y-1/2 origin-right pr-2",
};

/** Where the entrance starts: a few pixels closer to the control, rising away from it. */
const ENTER_FROM: Record<Side, string> = {
  top: "starting:data-[state=open]:translate-y-1",
  bottom: "starting:data-[state=open]:-translate-y-1",
  right: "starting:data-[state=open]:-translate-x-1",
  left: "starting:data-[state=open]:translate-x-1",
};

/**
 * A tooltip: a light bubble with pixel corners, on hover and on keyboard focus.
 *
 * It wraps its control instead of injecting anything into it: the handlers live on the wrapper,
 * so any child works. The bubble lives in the top layer (`popover="manual"`), so no overflow or
 * dialog ever clips it, and it is placed by measuring the wrapper, on open, scroll and resize.
 * It enters on a short spring, rising 4 px and growing from 96%, and leaves with a quicker fade.
 * When its label changes while open ("Copy" → "Copied!"), the old word rises out, the new one
 * rises in, and the bubble's width follows.
 *
 * Hover opens it with a mouse only: a tap has no hover, and would leave it stuck open. Keyboard
 * focus opens it only when the focus is visible. Escape dismisses it, and the pointer can move
 * onto the bubble without closing it (WCAG 1.4.13).
 */
export function Tooltip({
  label,
  shortcut,
  side = "top",
  delay = "none",
  forceVisible = false,
  descriptionId,
  children,
}: TooltipProps) {
  const [triggered, setTriggered] = React.useState(false);
  const [waiting, setWaiting] = React.useState(false);
  const timer = React.useRef(0);
  const visible = triggered || forceVisible;
  const describing = descriptionId !== undefined;

  // The word on show, the word leaving during a swap, and the last render's visibility. They
  // adjust during render, not in an effect: an effect would paint a frame with the old word
  // under the new width.
  const [shown, setShown] = React.useState<Word>({ text: label, shortcut, id: 0 });
  const [leaving, setLeaving] = React.useState<Word | null>(null);
  const [wasVisible, setWasVisible] = React.useState(visible);

  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible && leaving !== null) setLeaving(null);
  }

  // Closed, the word isn't swapped: the exit fades on the word it showed. Opening swaps at
  // once, and the bubble is born at its word's size. Open and staying open, the word on show
  // leaves; a second change cuts the first swap instead of stacking.
  if (visible && (label !== shown.text || shortcut !== shown.shortcut)) {
    setLeaving(wasVisible ? shown : null);
    setShown({ text: label, shortcut, id: shown.id + 1 });
  }

  const wrap = React.useRef<HTMLSpanElement>(null);
  const bubble = React.useRef<HTMLSpanElement>(null);

  /** Places the bubble against the wrapper: it is fixed in the top layer. */
  const place = React.useCallback(() => {
    const node = bubble.current;
    const box = wrap.current?.getBoundingClientRect();
    if (!node || !box) return;
    const { clientWidth, clientHeight } = document.documentElement;
    const style = node.style;
    style.left = style.right = style.top = style.bottom = "";
    if (side === "top" || side === "bottom") {
      style.left = `${box.left + box.width / 2}px`;
      if (side === "top") style.bottom = `${clientHeight - box.top}px`;
      else style.top = `${box.bottom}px`;
    } else {
      style.top = `${box.top + box.height / 2}px`;
      if (side === "right") style.left = `${box.right}px`;
      else style.right = `${clientWidth - box.left}px`;
    }
  }, [side]);

  // Every opening puts the bubble back on top of the top layer (above a modal dialog opened
  // since), places it, and keeps it placed while anything scrolls or the window resizes.
  React.useLayoutEffect(() => {
    const node = bubble.current;
    if (!visible || !node) return;
    if (node.matches(":popover-open")) node.hidePopover();
    node.showPopover();
    place();
    window.addEventListener("scroll", place, { capture: true, passive: true });
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place, { capture: true });
      window.removeEventListener("resize", place);
    };
  }, [visible, place]);

  const pill = React.useRef<HTMLSpanElement>(null);
  const outgoing = React.useRef<HTMLSpanElement>(null);

  // The width, on every swap, measured: from the current width if a swap is already running,
  // else the leaving word plus padding; to the natural width, the leaving word being out of flow.
  React.useLayoutEffect(() => {
    const node = pill.current;
    const word = outgoing.current;
    if (!node) return;
    if (!word) {
      node.style.width = "";
      return;
    }
    const box = getComputedStyle(node);
    const from = node.style.width
      ? parseFloat(box.width)
      : word.offsetWidth + parseFloat(box.paddingLeft) + parseFloat(box.paddingRight);
    node.style.width = "";
    const to = node.offsetWidth;
    if (Math.abs(from - to) < 0.5) return;
    node.style.width = `${from}px`;
    void node.offsetWidth;
    node.style.width = `${to}px`;
  }, [shown.id]);

  // Escape dismisses the open bubble, and a pending one with it.
  React.useEffect(() => {
    if (!triggered && !waiting) return;
    const dismiss = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      window.clearTimeout(timer.current);
      timer.current = 0;
      setWaiting(false);
      setTriggered(false);
    };
    document.addEventListener("keydown", dismiss);
    return () => document.removeEventListener("keydown", dismiss);
  }, [triggered, waiting]);

  React.useEffect(() => {
    const pending = timer;
    return () => window.clearTimeout(pending.current);
  }, []);

  /** Opens at once, or after the long wait. A running wait or an open bubble doesn't restart. */
  const show = () => {
    if (delay === "none") {
      setTriggered(true);
      return;
    }
    if (triggered || timer.current !== 0) return;
    setWaiting(true);
    timer.current = window.setTimeout(() => {
      timer.current = 0;
      setWaiting(false);
      setTriggered(true);
    }, LONG_DELAY_MS);
  };

  const hide = () => {
    window.clearTimeout(timer.current);
    timer.current = 0;
    setWaiting(false);
    setTriggered(false);
  };

  const text = (word: Word) => (
    <>
      {word.text}
      {word.shortcut && (
        <span className="ml-2 inline-flex gap-0.5 align-top">
          {shortcutKeys(word.shortcut).map((key, index) => (
            <Kbd key={index}>{key}</Kbd>
          ))}
        </span>
      )}
    </>
  );

  return (
    <span
      ref={wrap}
      data-slot="tooltip"
      className="relative inline-flex self-start"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") show();
      }}
      onPointerLeave={hide}
      onFocus={(event) => {
        // A focus set by script (a dialog focusing its first control after a click) doesn't
        // open the bubble: only a visible, keyboard focus does.
        if (event.target instanceof Element && event.target.matches(":focus-visible")) show();
      }}
      onBlur={hide}
    >
      {children}

      {/* The bubble stays mounted and switches by `data-state`: an exit can't animate on a
       * node that leaves the DOM. `display` transitions discretely, and the entrance starts
       * from `starting:` values. Its transparent padding touches the control, so the pointer
       * reaches the bubble without leaving the wrapper. */}
      <span
        ref={bubble}
        popover="manual"
        id={descriptionId}
        aria-hidden="true"
        data-state={visible ? "open" : "closed"}
        data-side={side}
        style={{ "--tooltip-spring": SPRING_POP } as React.CSSProperties}
        className={cn(
          // A popover's own stylesheet, undone: fixed in the top layer, placed by `place()`.
          "fixed inset-auto m-0 overflow-visible border-0 bg-transparent p-0",
          PLACEMENT[side],
          describing && "w-max",
          // The shadow is drawn here, as a filter: the clipped bubble below can't carry it.
          "[filter:drop-shadow(0_0_8px_oklch(0_0_0/0.1))]",
          "pointer-events-none hidden data-[state=open]:pointer-events-auto data-[state=open]:block",
          // Exit: a fade alone, quick. Entrance: in place and to size, on the spring.
          "opacity-0 transition-[opacity,translate,scale,display] transition-discrete duration-[120ms] ease-out",
          "data-[state=open]:opacity-100 data-[state=open]:duration-200 data-[state=open]:ease-(--tooltip-spring)",
          "starting:data-[state=open]:scale-[0.96] starting:data-[state=open]:opacity-0",
          ENTER_FROM[side],
          "motion-reduce:transition-none",
        )}
      >
        {/* The bubble. `flex justify-center` keeps a word wider than it centred while its
         * width glides; `overflow-hidden` clips it, and the pixel corners clip the rest. */}
        <span
          ref={pill}
          style={{ clipPath: PIXEL_CORNERS }}
          className={cn(
            "relative flex justify-center overflow-hidden bg-consort-bg-raised px-3 py-1",
            "font-consort-accent text-sm font-normal text-consort-fg",
            describing ? "max-w-64" : "whitespace-nowrap",
            "transition-[width] duration-200 ease-consort-in-out motion-reduce:transition-none",
          )}
          onTransitionEnd={(event) => {
            if (event.target === event.currentTarget && event.propertyName === "width") {
              event.currentTarget.style.width = "";
            }
          }}
        >
          {/* Keys are prefixed by role: React matches children by key across the list, and a
           * leaving word with the same number as the shown one would reuse its node. */}
          {leaving ? (
            <span
              key={`out-${leaving.id}`}
              ref={outgoing}
              className={cn(
                "absolute top-0 left-1/2 -translate-x-1/2 py-1 whitespace-nowrap",
                "-translate-y-full opacity-0",
                "transition-[translate,opacity] duration-200 ease-out motion-reduce:transition-none",
                "starting:translate-y-0 starting:opacity-100",
              )}
              onTransitionEnd={() => setLeaving(null)}
            >
              {text(leaving)}
            </span>
          ) : null}
          <span
            key={`in-${shown.id}`}
            className={cn(
              leaving &&
                "transition-[translate,opacity] duration-200 ease-out motion-reduce:transition-none",
              leaving && "starting:translate-y-full starting:opacity-0",
            )}
          >
            {text(shown)}
          </span>
        </span>
      </span>
    </span>
  );
}
