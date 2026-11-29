"use client";

import * as React from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
  type Transition,
} from "motion/react";
import { cn } from "@/lib/utils";
import { useHaptic } from "@/registry/consort/hooks/use-haptic";

type Size = "sm" | "md";
type Variant = "track" | "contrast";

/** A short spring with a touch of bounce: quick to land, soft at the end. */
const SPRING: Transition = { type: "spring", bounce: 0.2, duration: 0.45 };
/** The thumb sinks a little under a press, and springs back on release. */
const PRESS: Transition = { type: "spring", bounce: 0, duration: 0.2 };
/** How far a pointer travels before a press becomes a drag, in px. */
const DRAG_THRESHOLD = 4;
/** The farthest the thumb can be pulled past either end, in px: it resists more as it goes. */
const ELASTIC_LIMIT = 24;
/** How far ahead a thrown thumb is projected, in seconds of its release velocity. */
const FLING_PROJECTION = 0.12;
/** Below this release speed, in px/s, a drag is a placement, not a throw. */
const FLING_MIN_VELOCITY = 300;

/** iOS-style rubber band: follows the pull at first, then resists, never past the limit. */
function rubberBand(distance: number) {
  return (1 - 1 / ((distance * 0.55) / ELASTIC_LIMIT + 1)) * ELASTIC_LIMIT;
}

type SegmentedControlContextValue = {
  name: string;
  value: string | undefined;
  select: (value: string) => void;
  /** Focuses and selects the first or last enabled segment. */
  selectEdge: (edge: "first" | "last") => void;
  size: Size;
  variant: Variant;
  disabled: boolean;
  /** False until the thumb has been measured and placed once. */
  ready: boolean;
  thumbX: MotionValue<number>;
  thumbWidth: MotionValue<number>;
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
  /** Called with the new value on click, drag release, arrow keys, Home or End. */
  onValueChange?: (value: string) => void;
  /** The radio group name, for native form submission. Generated when omitted. */
  name?: string;
  /** `sm` for toolbars and dense UI, `md` everywhere else. */
  size?: Size;
  /** `track`: a raised thumb. `contrast`: an inverted thumb that flips the text under it. */
  variant?: Variant;
  /** Disables every segment. */
  disabled?: boolean;
  /** The Motion transition of the thumb. */
  transition?: Transition;
  /** A light haptic tick on touch devices each time a drag crosses into a new segment. */
  haptics?: boolean;
  /** Experimental. The thumb can be pulled a little past either end, and springs back. */
  elastic?: boolean;
  /** Experimental. A thrown thumb lands where the throw was heading, not just the nearest segment. */
  fling?: boolean;
}

/**
 * A row of mutually exclusive options with a thumb that glides to the selected one.
 *
 * Built on native radio inputs: arrow keys, focus, form submission and screen readers work
 * as they do for any radio group, plus Home and End. One thumb, driven by Motion values:
 * a new selection mid-flight redirects it, a drag makes it follow the pointer and snap to
 * the nearest segment on release, and the label under it changes colour exactly where the
 * thumb covers it.
 */
export function SegmentedControl({
  value: valueProp,
  defaultValue,
  onValueChange,
  name,
  size = "md",
  variant = "track",
  disabled = false,
  transition = SPRING,
  haptics = true,
  elastic = true,
  fling = true,
  className,
  children,
  onPointerDown,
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

  const root = React.useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const thumbX = useMotionValue(0);
  const thumbY = useMotionValue(0);
  const thumbWidth = useMotionValue(0);
  const thumbHeight = useMotionValue(0);
  const thumbScale = useMotionValue(1);
  const [ready, setReady] = React.useState(false);
  const [dragging, setDragging] = React.useState(false);

  // Read by the ResizeObserver callback, which outlives any single render.
  const latest = React.useRef({ value, ready: false, transition, reduceMotion, releaseVelocity: 0 });
  React.useLayoutEffect(() => {
    latest.current = { ...latest.current, value, transition, reduceMotion };
  });

  const segments = React.useCallback(
    () => Array.from(root.current?.querySelectorAll<HTMLElement>("[data-segmented-item]") ?? []),
    [],
  );

  const moveThumb = React.useCallback(
    (to: HTMLElement | undefined, animated: boolean) => {
      if (!to || to.offsetWidth === 0) return;
      thumbY.jump(to.offsetTop);
      thumbHeight.jump(to.offsetHeight);
      const { transition: spring, reduceMotion: calm, releaseVelocity } = latest.current;
      latest.current.releaseVelocity = 0;
      if (animated && !calm) {
        // A thrown thumb keeps its momentum into the spring instead of starting from rest.
        animate(thumbX, to.offsetLeft, releaseVelocity ? { ...spring, velocity: releaseVelocity } : spring);
        animate(thumbWidth, to.offsetWidth, spring);
      } else {
        thumbX.jump(to.offsetLeft);
        thumbWidth.jump(to.offsetWidth);
      }
    },
    [thumbX, thumbY, thumbWidth, thumbHeight],
  );

  const selectedSegment = React.useCallback(
    () => segments().find((segment) => segment.dataset.value === latest.current.value),
    [segments],
  );

  // First placement, and every resize after it (fonts loading, a parent changing width).
  // The first one jumps; later ones keep a glide in progress instead of cutting it.
  React.useLayoutEffect(() => {
    const element = root.current;
    if (!element) return;
    const observer = new ResizeObserver(() => {
      moveThumb(selectedSegment(), thumbX.isAnimating());
      if (!latest.current.ready) {
        latest.current.ready = true;
        setReady(true);
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [moveThumb, selectedSegment, thumbX]);

  // A new value glides the thumb there: click, keyboard, drag release, or a controlled change.
  React.useLayoutEffect(() => {
    if (latest.current.ready) moveThumb(selectedSegment(), true);
  }, [value, moveThumb, selectedSegment]);

  // Dragging: a press that travels past the threshold makes the thumb follow the pointer,
  // and any end of the gesture snaps it to the nearest enabled segment. A press that stays
  // put is left to the native label click. Move and release are heard on the window, from
  // the press on: a fast flick can leave the control before its first move event, and the
  // release must still land, wherever it happens.
  const drag = React.useRef<{
    startX: number;
    active: boolean;
    touch: boolean;
    segment: number;
    /** Recent thumb positions, to read the release velocity. */
    samples: { time: number; x: number }[];
  } | null>(null);
  const stopListening = React.useRef<(() => void) | null>(null);
  const tick = useHaptic();

  React.useEffect(() => () => stopListening.current?.(), []);

  const pointerX = (clientX: number) =>
    clientX - (root.current?.getBoundingClientRect().left ?? 0);

  const release = () => animate(thumbScale, 1, latest.current.reduceMotion ? { duration: 0 } : SPRING);

  const dragTo = (clientX: number) => {
    const current = drag.current;
    if (!current) return;
    if (!current.active) {
      if (Math.abs(clientX - current.startX) < DRAG_THRESHOLD) return;
      current.active = true;
      setDragging(true);
      thumbX.stop();
      // No text selection across the page while the thumb is held.
      document.documentElement.style.setProperty("user-select", "none");
      document.documentElement.style.setProperty("-webkit-user-select", "none");
    }
    const list = segments();
    const first = list[0];
    const last = list[list.length - 1];
    if (!first || !last) return;
    const width = thumbWidth.get();
    const min = first.offsetLeft;
    const max = last.offsetLeft + last.offsetWidth - width;
    const wanted = pointerX(clientX) - width / 2;
    const x = !elastic
      ? Math.min(Math.max(wanted, min), max)
      : wanted < min
        ? min - rubberBand(min - wanted)
        : wanted > max
          ? max + rubberBand(wanted - max)
          : wanted;
    thumbX.set(x);

    const now = performance.now();
    current.samples.push({ time: now, x });
    while (current.samples.length > 2 && now - current.samples[0].time > 100) current.samples.shift();

    // A haptic tick each time the thumb's centre crosses into another segment.
    const center = x + width / 2;
    const segment = list.findIndex(
      (item) => center >= item.offsetLeft && center < item.offsetLeft + item.offsetWidth,
    );
    if (segment !== -1 && segment !== current.segment) {
      if (current.segment !== -1 && current.touch && haptics) tick();
      current.segment = segment;
    }
  };

  // Every way a drag can end — release inside or outside, cancel, the window losing focus —
  // lands here, and always picks a segment: the thumb never rests between two.
  const finishDrag = () => {
    stopListening.current?.();
    const current = drag.current;
    drag.current = null;
    release();
    if (!current?.active) return;
    setDragging(false);
    document.documentElement.style.removeProperty("user-select");
    document.documentElement.style.removeProperty("-webkit-user-select");
    // Release velocity over the last ~100 ms of the drag, in px/s.
    const first = current.samples[0];
    const last = current.samples[current.samples.length - 1];
    const elapsed = first && last ? last.time - first.time : 0;
    const velocity = elapsed > 0 ? ((last.x - first.x) / elapsed) * 1000 : 0;
    const thrown = fling && Math.abs(velocity) > FLING_MIN_VELOCITY;
    latest.current.releaseVelocity = thrown ? velocity : 0;

    const center =
      thumbX.get() + thumbWidth.get() / 2 + (thrown ? velocity * FLING_PROJECTION : 0);
    const nearest = segments()
      .filter((segment) => segment.dataset.disabled === undefined)
      .reduce<HTMLElement | undefined>((best, segment) => {
        if (!best) return segment;
        const distance = Math.abs(segment.offsetLeft + segment.offsetWidth / 2 - center);
        const bestDistance = Math.abs(best.offsetLeft + best.offsetWidth / 2 - center);
        return distance < bestDistance ? segment : best;
      }, undefined);
    if (nearest?.dataset.value && nearest.dataset.value !== latest.current.value) {
      select(nearest.dataset.value);
    } else {
      moveThumb(selectedSegment(), true);
    }
  };

  const selectEdge = React.useCallback(
    (edge: "first" | "last") => {
      const radios = Array.from(
        root.current?.querySelectorAll<HTMLInputElement>("input[type=radio]:not(:disabled)") ?? [],
      );
      const target = edge === "first" ? radios[0] : radios[radios.length - 1];
      if (!target) return;
      target.focus();
      select(target.value);
    },
    [select],
  );

  const context = React.useMemo(
    () => ({
      name: name ?? id,
      value,
      select,
      selectEdge,
      size,
      variant,
      disabled,
      ready,
      thumbX,
      thumbWidth,
    }),
    [name, id, value, select, selectEdge, size, variant, disabled, ready, thumbX, thumbWidth],
  );

  return (
    <SegmentedControlContext.Provider value={context}>
      <div
        ref={root}
        role="radiogroup"
        aria-disabled={disabled || undefined}
        data-dragging={dragging ? "" : undefined}
        className={cn(
          "group/segmented relative inline-grid touch-pan-y auto-cols-fr grid-flow-col gap-1 rounded-full bg-consort-bg-muted p-1 select-none",
          className,
        )}
        onPointerDown={(event) => {
          onPointerDown?.(event);
          if (disabled || event.button !== 0) return;
          stopListening.current?.();
          const { pointerId } = event;
          drag.current = {
            startX: event.clientX,
            active: false,
            touch: event.pointerType === "touch",
            segment: -1,
            samples: [],
          };
          const x = pointerX(event.clientX);
          if (x >= thumbX.get() && x <= thumbX.get() + thumbWidth.get()) {
            animate(thumbScale, 0.95, latest.current.reduceMotion ? { duration: 0 } : PRESS);
          }

          const onMove = (move: PointerEvent) => {
            if (move.pointerId === pointerId) dragTo(move.clientX);
          };
          const onEnd = (end: PointerEvent) => {
            if (end.pointerId === pointerId) finishDrag();
          };
          window.addEventListener("pointermove", onMove);
          window.addEventListener("pointerup", onEnd);
          window.addEventListener("pointercancel", onEnd);
          window.addEventListener("blur", finishDrag);
          stopListening.current = () => {
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerup", onEnd);
            window.removeEventListener("pointercancel", onEnd);
            window.removeEventListener("blur", finishDrag);
            stopListening.current = null;
          };
        }}
        {...props}
      >
        <motion.span
          aria-hidden
          style={{
            x: thumbX,
            y: thumbY,
            width: thumbWidth,
            height: thumbHeight,
            scale: thumbScale,
            opacity: ready && value !== undefined ? 1 : 0,
          }}
          className={cn(
            "pointer-events-none absolute top-0 left-0 rounded-full",
            variant === "track" ? "bg-consort-bg-raised" : "bg-consort-bg-inverse",
          )}
        />
        {children}
      </div>
    </SegmentedControlContext.Provider>
  );
}

const SIZES: Record<Size, { item: string; icon: string }> = {
  sm: { item: "h-7 px-2.5 text-xs", icon: "w-7" },
  md: { item: "h-8 px-3 text-sm", icon: "w-8" },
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
  const label = React.useRef<HTMLLabelElement>(null);
  const checked = control.value === value;
  const disabled = control.disabled || disabledProp;
  const iconOnly = ariaLabel !== undefined;

  // The selected-colour copy of the label shows only where the thumb covers this segment.
  const clipPath = useTransform(() => {
    const x = control.thumbX.get();
    const width = control.thumbWidth.get();
    const element = label.current;
    if (!element) return "inset(0 100% 0 0)";
    const { offsetLeft: left, offsetWidth: size } = element;
    const start = Math.min(Math.max(x - left, 0), size);
    const end = Math.min(Math.max(left + size - (x + width), 0), size);
    return `inset(0 ${end}px 0 ${start}px)`;
  });

  const selectedText =
    control.variant === "contrast" ? "text-consort-fg-inverse" : "text-consort-fg";

  return (
    <label
      ref={label}
      data-segmented-item=""
      data-value={value}
      data-state={checked ? "on" : "off"}
      data-disabled={disabled ? "" : undefined}
      className={cn(
        "group relative inline-flex cursor-pointer items-center justify-center rounded-full font-consort-accent whitespace-nowrap",
        "text-consort-fg-subtle transition-[color,outline-offset,outline-color] duration-200 ease-consort-out hover:text-consort-fg",
        // The focus ring arrives: it closes in from further out as it fades in.
        "outline-2 outline-offset-4 outline-transparent has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-consort-ring",
        "data-disabled:cursor-not-allowed data-disabled:opacity-50 data-disabled:hover:text-consort-fg-subtle",
        // A taller invisible hit area, so the small size stays easy to tap.
        "after:absolute after:inset-x-0 after:-inset-y-1.5 after:content-['']",
        SIZES[control.size].item,
        iconOnly && cn("px-0", SIZES[control.size].icon),
        // Before the thumb is placed, the selected label carries the selection on its own.
        !control.ready && checked && "text-consort-fg",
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
        onKeyDown={(event) => {
          // Native radios handle the arrow keys; Home and End are added here.
          if (event.key !== "Home" && event.key !== "End") return;
          event.preventDefault();
          control.selectEdge(event.key === "Home" ? "first" : "last");
        }}
      />
      <span className="relative inline-flex items-center gap-1.5">
        {children}
      </span>
      <motion.span
        aria-hidden
        style={{ clipPath }}
        className={cn(
          "pointer-events-none absolute inset-0 flex items-center justify-center",
          selectedText,
          !control.ready && "opacity-0",
        )}
      >
        <span className="inline-flex items-center gap-1.5">
          {children}
        </span>
      </motion.span>
    </label>
  );
}
