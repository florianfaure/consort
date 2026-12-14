"use client";

import * as React from "react";
import { Pause, Play } from "@neume-icons/react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { Button } from "@/registry/consort/ui/button";

/** Under the mouse, the band slows to this share of its speed, to be read; it doesn't stop. */
const HOVER = 0.2;
/** How quickly the speed eases to a new one, in seconds: a brake, not a halt. */
const EASE = 0.3;
/** After a throw, the band coasts back to its own speed more slowly, in seconds. */
const COAST = 0.6;
/** The fastest a throw sends the band, in px per second. */
const THROW_MAX = 3000;
/** Pixels a mouse moves before a press becomes a drag, so a click on a link still works. */
const DRAG_FROM = 4;
/** How quickly a focused item is brought into view, in seconds. */
const REVEAL = 0.12;

export interface MarqueeProps extends React.ComponentProps<"div"> {
  /** How fast the band moves, in px per second. */
  speed?: number;
  /** Moves the band towards the end of the line instead of its start. */
  reverse?: boolean;
  /** What the band shows, such as "Customers". */
  "aria-label"?: string;
}

/**
 * A band that scrolls its content in a loop: logos, quotes, news. Under the mouse it slows, to be
 * read; with the focus inside it stops, and brings the focused item into view. It can be grabbed
 * and thrown, by mouse or finger, and coasts back to its own speed. A button pauses it (WCAG
 * 2.2.2); with reduced motion it starts paused. Its ends fade out.
 *
 * The content is repeated to fill the band; the copies are hidden from assistive tech and the
 * keyboard, so each item is read and reached once. Space the items with `--marquee-gap`.
 */
export function Marquee({
  speed = 40,
  reverse = false,
  className,
  children,
  onClickCapture,
  ...props
}: MarqueeProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const viewport = React.useRef<HTMLDivElement>(null);
  const track = React.useRef<HTMLDivElement>(null);
  const first = React.useRef<HTMLDivElement>(null);

  const [copies, setCopies] = React.useState(1);
  // Paused by its button; under reduced motion, until the reader asks for it.
  const [stopped, setStopped] = React.useState<boolean | null>(null);
  const paused = stopped ?? reduceMotion;

  // The band's state, read and written every frame, outside React.
  const band = React.useRef({
    offset: 0,
    velocity: 0,
    ease: EASE,
    width: 0,
    last: 0,
    frame: 0,
    visible: true,
    hovered: false,
    focused: null as HTMLElement | null,
    drag: null as null | {
      id: number;
      type: string;
      x: number;
      y: number;
      from: number;
      begun: boolean;
      sample: { x: number; t: number };
      speed: number;
    },
    dragged: false,
  });
  const latest = React.useRef({ speed, reverse, paused });
  React.useLayoutEffect(() => {
    latest.current = { speed, reverse, paused };
  });

  /** -1 in a right-to-left page: the band runs towards the start of the line either way. */
  const sign = () =>
    viewport.current && getComputedStyle(viewport.current).direction === "rtl" ? -1 : 1;

  // Enough copies to fill the band, measured as it and its content resize.
  React.useLayoutEffect(() => {
    const area = viewport.current;
    const content = first.current;
    if (!area || !content) return;
    const measure = () => {
      const width = content.offsetWidth;
      band.current.width = width;
      setCopies(width > 0 ? Math.ceil(area.clientWidth / width) + 1 : 1);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(area);
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  // The loop: it runs while the band is on screen.
  React.useEffect(() => {
    const state = band.current;
    const tick = (now: number) => {
      const elapsed = state.last ? Math.min(0.05, (now - state.last) / 1000) : 0;
      state.last = now;
      const { speed, reverse, paused } = latest.current;
      const width = state.width;
      const direction = sign();

      if (state.drag?.begun) {
        // The pointer moves it.
      } else if (state.focused) {
        // Stopped, with the focused item drawn into view.
        const want = inView(state.focused);
        if (want !== null)
          state.offset += (want - state.offset) * (1 - Math.exp(-elapsed / REVEAL));
        state.velocity = 0;
      } else {
        const target =
          paused || state.focused ? 0 : speed * (reverse ? -1 : 1) * (state.hovered ? HOVER : 1);
        state.velocity += (target - state.velocity) * (1 - Math.exp(-elapsed / state.ease));
        if (Math.abs(target - state.velocity) < 1) state.ease = EASE;
        // Close enough, it settles: paused, it holds still, not a hair a frame.
        if (Math.abs(target - state.velocity) < 0.05) state.velocity = target;
        state.offset += state.velocity * elapsed;
      }
      if (width > 0 && !state.focused) state.offset = ((state.offset % width) + width) % width;
      // Focusing an item scrolls the band's box to it; the band moves by its own offset only.
      const area = viewport.current;
      if (area && area.scrollLeft !== 0) area.scrollLeft = 0;
      if (track.current) {
        track.current.style.transform = `translate3d(${-state.offset * direction}px, 0, 0)`;
      }
      state.frame = state.visible ? requestAnimationFrame(tick) : 0;
    };

    /**
     * The offset that shows a focused item whole, inside the fades, as close as can be to where
     * the band is: it stays on the first copy, the one the keyboard reaches.
     */
    const inView = (item: HTMLElement) => {
      const area = viewport.current;
      const content = first.current;
      if (!area || !content || !content.contains(item)) return null;
      const rtl = sign() < 0;
      const box = item.getBoundingClientRect();
      const copy = content.getBoundingClientRect();
      const start = rtl ? copy.right - box.right : box.left - copy.left;
      const fade = parseFloat(getComputedStyle(area).getPropertyValue("--marquee-fade")) || 0;
      const low = start + box.width - area.clientWidth + fade;
      const high = start - fade;
      const clamped = Math.min(Math.max(state.offset, low), Math.max(low, high));
      return Math.max(0, Math.min(clamped, Math.max(0, state.width - 1)));
    };

    const start = () => {
      if (state.frame || !state.visible) return;
      state.last = 0;
      state.frame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => {
      state.visible = entry.isIntersecting;
      start();
    });
    if (viewport.current) observer.observe(viewport.current);
    start();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(state.frame);
      state.frame = 0;
    };
  }, []);

  // With the focus on an item, the band stops and draws it into view. Native listeners: they
  // hear the focus of any element inside, React's or not.
  React.useEffect(() => {
    const area = viewport.current;
    if (!area) return;
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      if (first.current?.contains(target)) band.current.focused = target;
    };
    const onFocusOut = (event: FocusEvent) => {
      const next = event.relatedTarget as Node | null;
      if (!next || !first.current?.contains(next)) band.current.focused = null;
    };
    area.addEventListener("focusin", onFocusIn);
    area.addEventListener("focusout", onFocusOut);
    return () => {
      area.removeEventListener("focusin", onFocusIn);
      area.removeEventListener("focusout", onFocusOut);
    };
  }, []);

  // ── The pointer ────────────────────────────────────────────────────────────────────────────
  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = band.current;
    if (event.button !== 0 || state.drag) return;
    const now = performance.now();
    state.drag = {
      id: event.pointerId,
      type: event.pointerType,
      x: event.clientX,
      y: event.clientY,
      from: state.offset,
      begun: false,
      sample: { x: event.clientX, t: now },
      speed: 0,
    };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = band.current;
    const drag = state.drag;
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.begun) {
      // A finger moving mostly up or down scrolls the page; the browser takes it.
      const threshold = drag.type === "mouse" ? DRAG_FROM : 6;
      if (Math.hypot(dx, dy) < threshold) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        state.drag = null;
        return;
      }
      drag.begun = true;
      state.focused = null;
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // The pointer may be gone already.
      }
    }
    const direction = sign();
    state.offset = drag.from - dx * direction;
    const now = performance.now();
    const elapsed = (now - drag.sample.t) / 1000;
    if (elapsed > 0) {
      const speed = (-(event.clientX - drag.sample.x) * direction) / elapsed;
      drag.speed += (speed - drag.speed) * 0.5;
      drag.sample = { x: event.clientX, t: now };
    }
  };

  const onPointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = band.current;
    const drag = state.drag;
    if (!drag || drag.id !== event.pointerId) return;
    state.drag = null;
    if (!drag.begun) return;
    // Let go, it keeps the throw's speed, then coasts back to its own.
    const still = performance.now() - drag.sample.t > 80;
    state.velocity = still ? 0 : Math.max(-THROW_MAX, Math.min(THROW_MAX, drag.speed));
    state.ease = COAST;
    state.dragged = true;
    setTimeout(() => (state.dragged = false), 0);
  };

  return (
    <div
      data-slot="marquee"
      data-paused={paused ? "" : undefined}
      role="marquee"
      className={cn(
        "group/marquee flex items-center gap-1 [--marquee-fade:3rem] [--marquee-gap:2rem]",
        className,
      )}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") band.current.hovered = true;
      }}
      onPointerLeave={() => (band.current.hovered = false)}
      {...props}
    >
      <div
        ref={viewport}
        data-slot="marquee-viewport"
        className={cn(
          "min-w-0 flex-1 cursor-grab touch-pan-y overflow-hidden select-none active:cursor-grabbing",
          "[mask-image:linear-gradient(to_right,transparent,#000_var(--marquee-fade),#000_calc(100%-var(--marquee-fade)),transparent)]",
        )}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onClickCapture={(event) => {
          if (band.current.dragged) {
            event.preventDefault();
            event.stopPropagation();
          }
          onClickCapture?.(event);
        }}
        onDragStart={(event) => event.preventDefault()}
      >
        <div ref={track} data-slot="marquee-track" className="flex w-max will-change-transform">
          <div
            ref={first}
            className="flex shrink-0 items-center gap-(--marquee-gap) pe-(--marquee-gap)"
          >
            {children}
          </div>
          {Array.from({ length: copies }, (_, index) => (
            <div
              key={index}
              aria-hidden
              inert
              className="flex shrink-0 items-center gap-(--marquee-gap) pe-(--marquee-gap)"
            >
              {children}
            </div>
          ))}
        </div>
      </div>
      {/* Beside the band, not over it. Quiet until the band is pointed at, focused or paused;
          always there on touch. */}
      <div
        className={cn(
          "flex shrink-0 items-center",
          "opacity-0 transition-opacity duration-200 ease-consort-out group-hover/marquee:opacity-100 has-focus-visible:opacity-100 pointer-coarse:opacity-100",
          paused && "opacity-100",
        )}
      >
        <Button
          variant="ghost"
          size="sm"
          icon={paused ? <Play /> : <Pause />}
          label={paused ? "Play" : "Pause"}
          onClick={() => setStopped(!paused)}
        />
      </div>
    </div>
  );
}
