"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "@neume-icons/react";
import { animate, useReducedMotion, type AnimationPlaybackControls } from "motion/react";
import { cn } from "@/lib/utils";
import { Button } from "@/registry/consort/ui/button";

/** The one spring: a slide settles quickly, with a hint of bounce. */
const SETTLE = { type: "spring", bounce: 0.12, duration: 0.6 } as const;
/** A mouse drag past an end gives a third of its distance, before it springs back. */
const RESISTANCE = 1 / 3;
/** How far a flick carries, in seconds of its speed. */
const THROW = 0.18;
/** The fastest a flick is taken to go, in px per second: a hard one throws on a few slides, not all. */
const TOP_SPEED = 2400;
/** Pixels a mouse moves before a press becomes a drag, so a click on a link inside still works. */
const DRAG_FROM = 4;

type SlideContext = { index: number; count: number };
const SlideContext = React.createContext<SlideContext | null>(null);

export interface CarouselProps extends Omit<React.ComponentProps<"section">, "aria-label"> {
  /** What the slides are, for assistive tech: "Featured stays". */
  "aria-label": string;
}

/**
 * Slides in a row, one stop each. A finger or a trackpad scrolls them natively and they snap; a
 * mouse drags them, and a flick throws them on, settling on a spring. Under them, dots show
 * where you are, and two buttons step back and forth.
 *
 * Each `CarouselSlide` takes the whole width; give it a `basis` to show several, such as
 * `basis-[calc(50%-0.5rem)]` for two.
 */
export function Carousel({ children, className, ...props }: CarouselProps) {
  const viewport = React.useRef<HTMLDivElement>(null);
  const track = React.useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const slides = React.Children.toArray(children);

  // Where each stop scrolls to, in px from the start, measured from the slides as laid out.
  const [stops, setStops] = React.useState<number[]>([0]);
  const [current, setCurrent] = React.useState(0);
  const motionRef = React.useRef<AnimationPlaybackControls[]>([]);
  // The status says where the row is once someone has moved it, not on load.
  const [announced, setAnnounced] = React.useState(false);

  const rtl = () =>
    viewport.current !== null && getComputedStyle(viewport.current).direction === "rtl";
  // scrollLeft runs negative in a right-to-left page; positions here always count from the start.
  const position = () => Math.abs(viewport.current?.scrollLeft ?? 0);
  const scrollTo = (value: number) => {
    if (viewport.current) viewport.current.scrollLeft = rtl() ? -value : value;
  };
  const nearest = (value: number, list = stops) =>
    list.reduce(
      (best, stop, i) => (Math.abs(stop - value) < Math.abs(list[best] - value) ? i : best),
      0,
    );

  const measure = React.useCallback(() => {
    const element = viewport.current;
    if (!element) return;
    const box = element.getBoundingClientRect();
    const right = getComputedStyle(element).direction === "rtl";
    const max = element.scrollWidth - element.clientWidth;
    const scrolled = Math.abs(element.scrollLeft);
    const next: number[] = [];
    for (const slide of element.querySelectorAll<HTMLElement>("[data-slot=carousel-slide]")) {
      const rect = slide.getBoundingClientRect();
      const offset = (right ? box.right - rect.right : rect.left - box.left) + scrolled;
      const stop = Math.round(Math.min(offset, max));
      if (next.length === 0 || stop - next[next.length - 1] > 1) next.push(stop);
    }
    setStops((previous) =>
      previous.length === next.length && previous.every((stop, i) => stop === next[i])
        ? previous
        : next.length > 0
          ? next
          : [0],
    );
  }, []);

  React.useLayoutEffect(() => {
    measure();
    const element = viewport.current;
    if (!element) return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    for (const slide of element.children[0]?.children ?? []) observer.observe(slide);
    return () => observer.disconnect();
  }, [measure, slides.length]);

  const onScroll = () => {
    const index = nearest(position());
    if (index !== current) setCurrent(index);
    setAnnounced(true);
  };

  /** Hands the scroll back to the browser's snapping. */
  const release = () => {
    if (viewport.current) viewport.current.style.scrollSnapType = "";
  };

  /** Stops a glide where it is, for a finger, a wheel or a new drag to take over. */
  const stop = () => {
    for (const playing of motionRef.current) playing.stop();
    motionRef.current = [];
    release();
  };

  /** Glides to a stop on the spring, with the speed a flick gave it. */
  const glide = (index: number, velocity = 0) => {
    const element = viewport.current;
    if (!element) return;
    const target = stops[Math.max(0, Math.min(index, stops.length - 1))];
    stop();
    setCurrent(Math.max(0, Math.min(index, stops.length - 1)));
    setAnnounced(true);
    if (reduceMotion) {
      scrollTo(target);
      return;
    }
    // Snapping would pull the scroll to the nearest stop on each frame: off while it glides.
    element.style.scrollSnapType = "none";
    motionRef.current.push(
      animate(position(), target, {
        ...SETTLE,
        velocity,
        onUpdate: scrollTo,
        onComplete: release,
      }),
    );
  };

  // A mouse drag, measured from where it started; the browser handles fingers and trackpads.
  const drag = React.useRef<{
    id: number;
    x: number;
    from: number;
    moved: boolean;
    samples: { x: number; t: number }[];
  } | null>(null);
  const [dragging, setDragging] = React.useState(false);
  // Set between the end of a drag and the click the browser sends after it.
  const dragged = React.useRef(false);
  const overshoot = (value: number) => {
    if (track.current) track.current.style.translate = value === 0 ? "" : `${value}px 0`;
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    stop();
    overshoot(0);
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      from: position(),
      moved: false,
      samples: [{ x: event.clientX, t: event.timeStamp }],
    };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    const element = viewport.current;
    if (!state || !element || event.pointerId !== state.id) return;
    const dx = event.clientX - state.x;
    if (!state.moved) {
      if (Math.abs(dx) < DRAG_FROM) return;
      state.moved = true;
      try {
        element.setPointerCapture(event.pointerId);
      } catch {
        // The pointer was let go in between: the drag goes on without the capture.
      }
      element.style.scrollSnapType = "none";
      setDragging(true);
    }
    // Forward is to the left in a left-to-right page, to the right in a right-to-left one.
    const wanted = state.from + (rtl() ? dx : -dx);
    const max = element.scrollWidth - element.clientWidth;
    const clamped = Math.max(0, Math.min(wanted, max));
    scrollTo(clamped);
    // Past an end, the row follows the mouse a third of the way, then springs back on release.
    const beyond = (wanted - clamped) * RESISTANCE;
    overshoot(rtl() ? beyond : -beyond);
    state.samples = [...state.samples.slice(-4), { x: event.clientX, t: event.timeStamp }];
  };

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    if (!state || event.pointerId !== state.id) return;
    drag.current = null;
    if (!state.moved) return;
    setDragging(false);
    dragged.current = true;
    setTimeout(() => (dragged.current = false), 0);
    const first = state.samples[0];
    const last = state.samples[state.samples.length - 1];
    const seconds = Math.max((last.t - first.t) / 1000, 0.001);
    // Speed in px per second, turned into the scroll's direction.
    const raw = ((last.x - first.x) / seconds) * (rtl() ? 1 : -1);
    const speed = Math.max(-TOP_SPEED, Math.min(raw, TOP_SPEED));
    const fresh = event.timeStamp - last.t < 80 ? speed : 0;
    let index = nearest(position() + fresh * THROW);
    // A quick flick always moves on at least one stop, even a short one.
    const from = nearest(state.from);
    if (index === from && Math.abs(fresh) > 400) index = from + Math.sign(fresh);
    glide(index, -fresh);
    // After the glide, which stops what was playing: the row springs back from past an end.
    const beyond = parseFloat(track.current?.style.translate ?? "") || 0;
    if (beyond !== 0 && !reduceMotion) {
      motionRef.current.push(animate(beyond, 0, { ...SETTLE, onUpdate: overshoot }));
    } else {
      overshoot(0);
    }
  };

  // A drag ends without a click on the link or button it started on.
  const onClickCapture = (event: React.MouseEvent) => {
    if (!dragged.current) return;
    event.preventDefault();
    event.stopPropagation();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.target !== event.currentTarget) return;
    const back = rtl() ? "ArrowRight" : "ArrowLeft";
    const on = rtl() ? "ArrowLeft" : "ArrowRight";
    const moves: Record<string, number> = {
      [back]: index - 1,
      [on]: index + 1,
      Home: 0,
      End: stops.length - 1,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    glide(moves[event.key]);
  };

  // The stops change when the row is resized: the current one stays in range.
  const index = Math.min(current, stops.length - 1);
  const several = stops.length > 1;

  return (
    <section
      data-slot="carousel"
      aria-roledescription="carousel"
      className={cn("flex min-w-0 flex-col gap-3", className)}
      {...props}
    >
      {/*
        The scrolling row is one Tab stop, inside the named carousel: the arrow keys step through
        it, and a mouse drags it. Its slides are named groups.
      */}
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
      <div
        ref={viewport}
        data-slot="carousel-viewport"
        data-dragging={dragging ? "" : undefined}
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        onScroll={onScroll}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onClickCapture={onClickCapture}
        onDragStart={(event) => event.preventDefault()}
        onWheel={stop}
        onTouchStart={stop}
        className={cn(
          "snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-consort-lg",
          "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          "outline-2 outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
          "[@media(pointer:fine)]:cursor-grab data-dragging:cursor-grabbing data-dragging:select-none",
        )}
      >
        <div ref={track} data-slot="carousel-track" className="flex gap-4">
          {slides.map((slide, index) => (
            <SlideContext.Provider key={index} value={{ index, count: slides.length }}>
              {slide}
            </SlideContext.Provider>
          ))}
        </div>
      </div>

      {several && (
        <div data-slot="carousel-controls" className="flex items-center justify-between gap-3">
          {/*
            The dots are a pointer's shortcut: hidden from assistive tech and out of the Tab order,
            as the buttons beside them and the arrow keys do the same. That is also why they can
            be smaller than a 24 px target.
          */}
          <div aria-hidden className="flex items-center">
            {stops.map((_, stop) => (
              <button
                key={stop}
                type="button"
                tabIndex={-1}
                onClick={() => glide(stop)}
                className="group/dot grid h-6 cursor-pointer place-items-center px-[3px]"
              >
                <span
                  data-active={stop === index ? "" : undefined}
                  className={cn(
                    "h-1.5 w-1.5 rounded-full bg-consort-fg-subtle/50 transition-[width,background-color] duration-300 ease-consort-out",
                    "group-hover/dot:bg-consort-fg-subtle motion-reduce:transition-none",
                    "data-active:w-4 data-active:bg-consort-fg",
                  )}
                />
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              icon={<ChevronLeft className="rtl:-scale-x-100" />}
              label="Previous slide"
              disabled={index === 0}
              onClick={() => glide(index - 1)}
            />
            <Button
              variant="ghost"
              size="sm"
              icon={<ChevronRight className="rtl:-scale-x-100" />}
              label="Next slide"
              disabled={index === stops.length - 1}
              onClick={() => glide(index + 1)}
            />
          </div>
        </div>
      )}
      <span role="status" className="sr-only">
        {several && announced ? `${index + 1} of ${stops.length}` : ""}
      </span>
    </section>
  );
}

export type CarouselSlideProps = React.ComponentProps<"div">;

/** One slide: the whole width by default, named "2 of 5" for assistive tech. */
export function CarouselSlide({ className, ...props }: CarouselSlideProps) {
  const context = React.useContext(SlideContext);
  return (
    <div
      data-slot="carousel-slide"
      role="group"
      aria-roledescription="slide"
      aria-label={context ? `${context.index + 1} of ${context.count}` : undefined}
      className={cn("min-w-0 shrink-0 grow-0 basis-full snap-start", className)}
      {...props}
    />
  );
}
