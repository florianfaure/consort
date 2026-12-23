"use client";

import * as React from "react";
import { ArrowLeftRight } from "@neume-icons/react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type AnimationPlaybackControls,
  type MotionValue,
} from "motion/react";
import { cn } from "@/lib/utils";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

/** The one spring: the divider glides to a press on the image, and to each key. */
const GLIDE = { type: "spring", bounce: 0.15, duration: 0.5 } as const;
/** Pixels a press on the image travels before the divider stops gliding and follows it. */
const FOLLOW_FROM = 3;
/** Percent a key moves the divider; with Shift, or Page Up and Down, ten times as far. */
const STEP = 1;
const BIG_STEP = 10;

const clamp = (value: number) => Math.min(100, Math.max(0, value));

export interface ImageCompareProps extends Omit<
  React.ComponentProps<"div">,
  | "children"
  | "defaultValue"
  | "onDrag"
  | "onDragStart"
  | "onDragEnd"
  | "onAnimationStart"
  | "onAnimationEnd"
  | "onAnimationIteration"
> {
  /** What is shown at the start of the line, left in a left-to-right page: an image, usually. */
  before: React.ReactNode;
  /** What is shown at the end of the line, over the first, past the divider. */
  after: React.ReactNode;
  /** Where the divider is, in percent of the width from the start. Controlled. */
  value?: number;
  /** Where the divider starts, when uncontrolled. */
  defaultValue?: number;
  /** Called as the divider moves, with its place in percent. */
  onValueChange?: (value: number) => void;
  /** The divider's name, for assistive tech. */
  label?: string;
}

/**
 * Two images on top of each other, split by a divider: the first shows before it, the second
 * after. The divider is dragged by its handle or anywhere on the images, by mouse or finger, and
 * glides on a spring to where the image is pressed. Its handle is a slider for the keyboard.
 *
 * The first image sets the size; the second is laid over it and cropped to the same box.
 */
export function ImageCompare({
  before,
  after,
  value: valueProp,
  defaultValue = 50,
  onValueChange,
  label = "Before and after",
  className,
  style,
  ...props
}: ImageCompareProps) {
  const root = React.useRef<HTMLDivElement>(null);
  const handle = React.useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion() ?? false;

  const [inner, setInner] = React.useState(() => clamp(defaultValue));
  const controlled = valueProp !== undefined;
  const value = controlled ? clamp(valueProp) : inner;

  const position = useMotionValue(value);
  const share = useTransform(position, (v) => `${v}%`);
  const glide = React.useRef<AnimationPlaybackControls | null>(null);
  /** Where the divider is going: the last place given to it. */
  const target = React.useRef(value);
  const [dragging, setDragging] = React.useState(false);

  const latest = React.useRef({ controlled, onValueChange });
  React.useLayoutEffect(() => {
    latest.current = { controlled, onValueChange };
  });

  /** Hands a new place over, to the state that holds it. */
  const commit = (next: number) => {
    if (!latest.current.controlled) setInner(next);
    latest.current.onValueChange?.(next);
  };

  /** Moves the divider: gliding there, or at once. */
  const go = (next: number, smooth: boolean) => {
    target.current = next;
    glide.current?.stop();
    glide.current = null;
    if (smooth && !reduceMotion) glide.current = animate(position, next, GLIDE);
    else position.set(next);
  };

  // A value set from outside: the divider glides to it. One it was given here, by the pointer or
  // a key, is already where it is going.
  React.useEffect(() => {
    if (target.current !== value) go(value, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs on the value alone
  }, [value]);

  // ── The pointer ────────────────────────────────────────────────────────────────────────────
  /** The place under a pointer, in percent from the start of the line. */
  const placeAt = (clientX: number) => {
    const element = root.current;
    if (!element) return value;
    const box = element.getBoundingClientRect();
    const fraction = (clientX - box.left) / box.width;
    const rtl = getComputedStyle(element).direction === "rtl";
    return clamp((rtl ? 1 - fraction : fraction) * 100);
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    props.onPointerDown?.(event);
    if (event.defaultPrevented || event.button !== 0) return;
    // Kept from the browser, which would take the focus back from the handle to the page.
    event.preventDefault();
    const element = event.currentTarget;
    const startX = event.clientX;
    const onHandle = !!handle.current?.contains(event.target as Node);
    // On the handle, it is held where it was grabbed; on the image, the divider glides there.
    const offset = onHandle ? placeAt(startX) - position.get() : 0;
    let following = onHandle;
    if (!onHandle) {
      const next = placeAt(startX);
      go(next, true);
      commit(next);
    }
    // The focus goes to the handle, without its ring: the keys move it from there.
    handle.current?.setAttribute("data-pointer", "");
    handle.current?.focus({ preventScroll: true });
    // Captured, so a drag that leaves the box still moves it; a pointer that can't be captured
    // still works while over it.
    try {
      element.setPointerCapture(event.pointerId);
    } catch {}
    setDragging(true);

    const onMove = (e: PointerEvent) => {
      if (e.pointerId !== event.pointerId) return;
      if (!following) {
        if (Math.abs(e.clientX - startX) <= FOLLOW_FROM) return;
        following = true;
      }
      const next = clamp(placeAt(e.clientX) - offset);
      go(next, false);
      commit(next);
    };
    const onEnd = (e: PointerEvent) => {
      if (e.pointerId !== event.pointerId) return;
      element.removeEventListener("pointermove", onMove);
      element.removeEventListener("pointerup", onEnd);
      element.removeEventListener("pointercancel", onEnd);
      setDragging(false);
    };
    element.addEventListener("pointermove", onMove);
    element.addEventListener("pointerup", onEnd);
    element.addEventListener("pointercancel", onEnd);
  };

  // ── The keyboard ───────────────────────────────────────────────────────────────────────────
  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    event.currentTarget.removeAttribute("data-pointer");
    const rtl = root.current ? getComputedStyle(root.current).direction === "rtl" : false;
    const step = event.shiftKey ? BIG_STEP : STEP;
    // Left and right move it the way they point, whichever way the line runs.
    const towardsEnd = rtl ? -step : step;
    const moves: Record<string, number> = {
      ArrowRight: value + towardsEnd,
      ArrowLeft: value - towardsEnd,
      ArrowUp: value + step,
      ArrowDown: value - step,
      PageUp: value + BIG_STEP,
      PageDown: value - BIG_STEP,
      Home: 0,
      End: 100,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    const next = clamp(moves[event.key]);
    if (next === value) return;
    go(next, true);
    commit(next);
  };

  const rounded = Math.round(value);

  return (
    <motion.div
      ref={root}
      data-slot="image-compare"
      data-dragging={dragging ? "" : undefined}
      style={{ ...style, "--compare": share } as React.ComponentProps<typeof motion.div>["style"]}
      className={cn(
        "group relative isolate cursor-ew-resize touch-pan-y overflow-hidden rounded-consort-lg select-none",
        "[&_img]:pointer-events-none data-dragging:cursor-grabbing",
        className,
      )}
      {...props}
      onPointerDown={onPointerDown}
    >
      <div
        data-slot="image-compare-before"
        className="relative h-full *:[img,video]:block *:[img,video]:size-full *:[img,video]:object-cover"
      >
        {before}
      </div>
      {/* Laid over the first and cropped from the divider: the clip-path, unlike a narrower box,
          leaves it the same size, so the two line up whatever their content. */}
      <div
        data-slot="image-compare-after"
        className={cn(
          "absolute inset-0 *:[img,video]:block *:[img,video]:size-full *:[img,video]:object-cover",
          "[clip-path:inset(0_0_0_var(--compare))] rtl:[clip-path:inset(0_var(--compare)_0_0)]",
        )}
      >
        {after}
      </div>

      <Trail position={position} />

      {/* The divider: a line across, and a handle on it that stays clear of the edges. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 start-(--compare) w-0.5 -translate-x-1/2 bg-consort-bg-raised shadow-consort-sm rtl:translate-x-1/2"
      />
      <div
        ref={handle}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-orientation="horizontal"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={rounded}
        aria-valuetext={`${rounded}% before, ${100 - rounded}% after`}
        data-slot="image-compare-handle"
        onKeyDown={onKeyDown}
        onBlur={(event) => event.currentTarget.removeAttribute("data-pointer")}
        className={cn(
          "group/handle absolute top-1/2 start-[clamp(1.25rem,var(--compare),calc(100%-1.25rem))] grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rtl:translate-x-1/2",
          "cursor-grab rounded-full bg-consort-bg-raised text-consort-fg shadow-[0_0_0_1px_var(--consort-border),var(--consort-shadow-md)]",
          "[transition:scale_250ms_var(--consort-ease-spring),outline-color_150ms]",
          "outline-2 outline-offset-2 outline-transparent focus-visible:outline-consort-ring data-pointer:focus-visible:outline-transparent",
          "group-data-dragging:scale-110 group-data-dragging:cursor-grabbing motion-reduce:group-data-dragging:scale-100",
        )}
      >
        <PixelGlow strength={0.11} />
        <ArrowLeftRight size={16} className="relative" />
      </div>
    </motion.div>
  );
}

// ── The trail ──────────────────────────────────────────────────────────────────────────────────
/** The pixels of the Pixel Glow: 2 px square, 1 px apart, in four steps of light. */
const CELL = 2;
const PITCH = 3;
const LEVELS = 4;
/** How far behind the line pixels light, at the least: a slow move still leaves a few. */
const TAIL = 12;
/** The share of the pixels passed over that light: a scatter, not a column. */
const SCATTER = 0.12;
/** How far a pixel keeps clear of the line, in px: nothing lights under it or ahead of it. */
const CLEAR = 2;
/** Once the divider has passed, a pixel loses half its light every 110 ms, as in the Pixel Glow. */
const HALF_LIFE = 110;
/** How strongly a pixel lights at full light: barely, a hint over the picture. */
const STRENGTH = 0.18;

/**
 * A few pixels lit behind the divider as it moves, in the ink of the Pixel Glow, that fade where
 * it has passed: the Pixel Glow's pixels, drawn from the divider's moves rather than the pointer.
 * Only some of the pixels it passes over light, each to its own degree, so the trail is a faint
 * scatter. Nothing lights ahead of the line, and nothing is drawn under reduced motion.
 */
function Trail({ position }: { position: MotionValue<number> }) {
  const ref = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let cols = 0;
    let rows = 0;
    let width = 0;
    let light = new Float32Array(0);
    let frame = 0;
    let last = 0;
    let lastX: number | null = null;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      width = canvas.offsetWidth;
      const height = canvas.offsetHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(width / PITCH);
      rows = Math.ceil(height / PITCH);
      light = new Float32Array(cols * rows);
      lastX = null;
    };

    /** Where the line is, or was, in the canvas's px. */
    const toX = (value: number) => {
      const x = (value / 100) * width;
      return getComputedStyle(canvas).direction === "rtl" ? width - x : x;
    };

    const draw = (now: number) => {
      frame = 0;
      const elapsed = last ? now - last : 16;
      last = now;
      const keep = 0.5 ** (elapsed / HALF_LIFE);
      const x = toX(position.get());
      // The ground the line swept since the last frame, behind it, and a short tail.
      const moved = lastX !== null && Math.abs(x - lastX) > 0.25;
      const way = lastX !== null && x < lastX ? -1 : 1;
      const tail = Math.max(TAIL, Math.abs(x - (lastX ?? x)));
      lastX = x;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = getComputedStyle(canvas).color;
      let lit = false;
      for (let col = 0; col < cols; col++) {
        // How far behind the line the pixel's nearer edge is: ahead of it or under it, it's out.
        const edge = way > 0 ? col * PITCH + CELL : col * PITCH;
        const behind = (x - edge) * way;
        const near = moved && behind >= CLEAR && behind <= tail ? 1 - behind / tail : 0;
        for (let row = 0; row < rows; row++) {
          const i = row * cols + col;
          // A few of the pixels passed over light, each to its own degree.
          const target =
            near > 0 && Math.random() < SCATTER ? near * (0.4 + Math.random() * 0.6) : 0;
          // A pixel lights at once, and dims slowly: the trail.
          let value = target >= light[i] ? target : light[i] * keep;
          if (value < 0.03) value = 0;
          light[i] = value;
          if (value === 0) continue;
          lit = true;
          ctx.globalAlpha = (Math.ceil(value * LEVELS) / LEVELS) * STRENGTH;
          ctx.fillRect(col * PITCH, row * PITCH, CELL, CELL);
        }
      }
      ctx.globalAlpha = 1;
      if (lit || moved) frame = requestAnimationFrame(draw);
      else {
        last = 0;
        lastX = null;
      }
    };

    const wake = () => {
      if (motion.matches) {
        lastX = null;
        return;
      }
      if (frame) return;
      // Asleep, it starts the sweep from where the line was before this move.
      lastX = toX(position.getPrevious() ?? position.get());
      frame = requestAnimationFrame(draw);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const stop = position.on("change", wake);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      stop();
    };
  }, [position]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      data-slot="image-compare-trail"
      className="pointer-events-none absolute inset-0 size-full text-consort-fg"
    />
  );
}
