"use client";

import * as React from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import {
  AnimatePresence,
  animate,
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  type MotionValue,
  type Transition,
} from "motion/react";
import { Close } from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { Button } from "@/registry/consort/ui/button";
import {
  ANCHORED_REVEAL,
  REVEAL,
  anchoredReveal,
  reveal,
} from "@/registry/consort/lib/motion-presets";

/** The light glides from one part of the page to the next on this spring. */
const GLIDE: Transition = { type: "spring", bounce: 0.15, duration: 0.55 };
/** How long a glide lasts, in ms: while it runs, the light chases its part as the page scrolls. */
const GLIDING = 700;
/** The page dims at the pace of the reveal, and clears as fast as the card leaves. */
const DIM: Transition = { duration: 0.3, ease: REVEAL.enter.ease };
/** Reduced motion: everything only fades, and the light jumps. */
const CALM: Transition = { duration: 0.15 };
/** The light's room around its part, the gap to the card, and the card's distance from the edges, in px. */
const PAD = 6;
const GAP = 12;
const MARGIN = 12;

type Side = "top" | "bottom" | "left" | "right";
type Box = { x: number; y: number; w: number; h: number; r: number };

export type TourStep = {
  /**
   * The part of the page the step is about: a ref, or a CSS selector. Without one, the step is
   * a card in the middle of the dimmed page: a welcome, or a last word.
   */
  target?: React.RefObject<HTMLElement | null> | string;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** More, under the description: a picture, a shortcut. */
  content?: React.ReactNode;
  /** Where the card goes, beside its part. `bottom` by default; it flips without room. */
  side?: Side;
};

export interface TourProps {
  steps: TourStep[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Called with the step shown, from 0. */
  onStepChange?: (index: number) => void;
  /** Called once the last step is done, before the tour closes. */
  onFinish?: () => void;
  /** Classes for the card. */
  className?: string;
}

function find(target: TourStep["target"]) {
  if (!target) return null;
  if (typeof target === "string") return document.querySelector<HTMLElement>(target);
  return target.current;
}

/**
 * The light around a part: its box with room around it, and its corners, a little rounder. It is
 * measured on the page, not the window, so a scroll carries it along with its part rather than
 * sending it gliding after it.
 */
function light(element: HTMLElement | null): Box {
  if (!element) {
    return {
      x: window.scrollX + window.innerWidth / 2,
      y: window.scrollY + window.innerHeight / 2,
      w: 0,
      h: 0,
      r: 0,
    };
  }
  const rect = element.getBoundingClientRect();
  const radius = parseFloat(getComputedStyle(element).borderTopLeftRadius) || 0;
  return {
    x: rect.left + window.scrollX - PAD,
    y: rect.top + window.scrollY - PAD,
    w: rect.width + PAD * 2,
    h: rect.height + PAD * 2,
    r: Math.min(radius + PAD, (rect.height + PAD * 2) / 2),
  };
}

const OPPOSITE: Record<Side, Side> = { top: "bottom", bottom: "top", left: "right", right: "left" };

/** Where the card goes beside the light: on its side, or the other one, or where there's most room. */
function place(box: Box, card: { width: number; height: number }, preferred: Side) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const clamp = (value: number, size: number, room: number) =>
    Math.max(MARGIN, Math.min(value, room - size - MARGIN));
  if (box.w === 0 && box.h === 0) {
    return {
      x: clamp(box.x - card.width / 2, card.width, vw),
      y: clamp(box.y - card.height / 2, card.height, vh),
      side: "bottom" as Side,
    };
  }
  const room: Record<Side, number> = {
    top: box.y - GAP - MARGIN,
    bottom: vh - (box.y + box.h) - GAP - MARGIN,
    left: box.x - GAP - MARGIN,
    right: vw - (box.x + box.w) - GAP - MARGIN,
  };
  const needs = (side: Side) => (side === "top" || side === "bottom" ? card.height : card.width);
  let side = preferred;
  if (room[side] < needs(side)) {
    side =
      room[OPPOSITE[side]] >= needs(OPPOSITE[side])
        ? OPPOSITE[side]
        : (Object.keys(room) as Side[]).reduce((a, b) => (room[b] > room[a] ? b : a));
  }
  const centreX = box.x + box.w / 2 - card.width / 2;
  const centreY = box.y + box.h / 2 - card.height / 2;
  const at = {
    top: { x: centreX, y: box.y - GAP - card.height },
    bottom: { x: centreX, y: box.y + box.h + GAP },
    left: { x: box.x - GAP - card.width, y: centreY },
    right: { x: box.x + box.w + GAP, y: centreY },
  }[side];
  return { x: clamp(at.x, card.width, vw), y: clamp(at.y, card.height, vh), side };
}

/**
 * A guided tour of a page: the page dims, a light picks out one part of it, and a card beside it
 * says what it's for. Next, the light glides to the following part, the page scrolling it into
 * view, and the card follows.
 *
 * Built on Base UI's Dialog: the focus stays in the card, Escape ends the tour, and the focus
 * goes back where it was. The page under it is out of reach while it runs.
 */
export function Tour({
  steps,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  onStepChange,
  onFinish,
  className,
}: TourProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen);
  const open = openProp ?? uncontrolled;
  const [index, setIndex] = React.useState(0);
  const step = steps[Math.min(index, steps.length - 1)];
  const last = index === steps.length - 1;

  const setOpen = (next: boolean) => {
    if (openProp === undefined) setUncontrolled(next);
    onOpenChange?.(next);
  };

  // Each opening starts from the first step, and gives the focus back where it was.
  const returnTo = React.useRef<HTMLElement | null>(null);
  const [wasOpen, setWasOpen] = React.useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setIndex(0);
  }
  React.useLayoutEffect(() => {
    if (open) returnTo.current = document.activeElement as HTMLElement | null;
  }, [open]);

  const go = (next: number) => {
    setIndex(next);
    onStepChange?.(next);
  };
  const finish = () => {
    onFinish?.();
    setOpen(false);
  };
  const forward = () => (last ? finish() : go(index + 1));
  const back = () => index > 0 && go(index - 1);

  return (
    <BaseDialog.Root
      open={open}
      // The page is out of reach, not a way out: only Escape and the cross end the tour.
      onOpenChange={(next, details) => {
        if (!next && details.reason === "outside-press") return;
        setOpen(next);
      }}
      modal="trap-focus"
    >
      <AnimatePresence>
        {open && (
          <BaseDialog.Portal keepMounted>
            <Stage
              key="tour"
              step={step}
              index={index}
              count={steps.length}
              last={last}
              reduceMotion={reduceMotion}
              onBack={back}
              onForward={forward}
              returnTo={returnTo}
              className={className}
            />
          </BaseDialog.Portal>
        )}
      </AnimatePresence>
    </BaseDialog.Root>
  );
}

function Stage({
  step,
  index,
  count,
  last,
  reduceMotion,
  onBack,
  onForward,
  returnTo,
  className,
}: {
  step: TourStep;
  index: number;
  count: number;
  last: boolean;
  reduceMotion: boolean;
  onBack: () => void;
  onForward: () => void;
  returnTo: React.RefObject<HTMLElement | null>;
  className?: string;
}) {
  const card = React.useRef<HTMLDivElement>(null);
  const next = React.useRef<HTMLButtonElement>(null);
  // Where the light is on the page, and where that is in the window.
  const pageX = useMotionValue(0);
  const pageY = useMotionValue(0);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const w = useMotionValue(0);
  const h = useMotionValue(0);
  const r = useMotionValue(0);
  const cardX = useMotionValue(0);
  const cardY = useMotionValue(0);
  const [side, setSide] = React.useState<Side>("bottom");
  // The light's destination, and until when it glides there rather than jumps.
  const goal = React.useRef<Box | null>(null);
  const glideUntil = React.useRef(0);

  // A new step: its part comes into view, and the light glides to it.
  React.useEffect(() => {
    const element = find(step.target);
    if (element) {
      const rect = element.getBoundingClientRect();
      const hidden = rect.top < MARGIN || rect.bottom > window.innerHeight - MARGIN;
      if (hidden) {
        element.scrollIntoView({
          block: "center",
          inline: "nearest",
          behavior: reduceMotion ? "auto" : "smooth",
        });
      }
    }
    // The first step appears in place; the others glide.
    if (goal.current) glideUntil.current = performance.now() + GLIDING;
  }, [step, reduceMotion]);

  // Every frame the light follows its part, through a scroll or a resize, and the card the light.
  const follow = (time: number) => {
    const box = light(find(step.target));
    const previous = goal.current;
    if (
      !previous ||
      previous.x !== box.x ||
      previous.y !== box.y ||
      previous.w !== box.w ||
      previous.h !== box.h ||
      previous.r !== box.r
    ) {
      goal.current = box;
      const gliding = previous && !reduceMotion && time < glideUntil.current;
      const values: [MotionValue<number>, number][] = [
        [pageX, box.x],
        [pageY, box.y],
        [w, box.w],
        [h, box.h],
        [r, box.r],
      ];
      for (const [value, to] of values) {
        if (gliding) animate(value, to, GLIDE);
        else value.jump(to);
      }
    }
    x.jump(pageX.get() - window.scrollX);
    y.jump(pageY.get() - window.scrollY);
    const element = card.current;
    if (!element) return;
    const now = { x: x.get(), y: y.get(), w: w.get(), h: h.get(), r: r.get() };
    const spot = place(
      now,
      { width: element.offsetWidth, height: element.offsetHeight },
      step.side ?? "bottom",
    );
    cardX.jump(spot.x);
    cardY.jump(spot.y);
    // The side the card ends on, for the way it comes out.
    const end = goal.current;
    const settled = place(
      end ? { ...end, x: end.x - window.scrollX, y: end.y - window.scrollY } : now,
      { width: element.offsetWidth, height: element.offsetHeight },
      step.side ?? "bottom",
    ).side;
    if (settled !== side) setSide(settled);
  };
  useAnimationFrame(follow);
  // Placed before it is first painted, so it comes out where it belongs.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  React.useLayoutEffect(() => follow(performance.now()), []);

  const onKeyDown = (event: React.KeyboardEvent) => {
    const typing = (event.target as HTMLElement).closest("input, textarea, [contenteditable]");
    if (typing) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      onForward();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      if (index === 1) next.current?.focus();
      onBack();
    }
  };

  return (
    <>
      {/* The page, dimmed but for the light, and out of reach. */}
      <motion.div
        aria-hidden
        data-slot="tour-backdrop"
        className="fixed inset-0 z-(--consort-z-overlay,50)"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: reduceMotion ? CALM : REVEAL.exit }}
        transition={reduceMotion ? CALM : DIM}
      >
        <motion.div
          data-slot="tour-light"
          style={{ x, y, width: w, height: h, borderRadius: r }}
          className={cn(
            "pointer-events-none absolute top-0 left-0",
            "shadow-[0_0_0_200vmax_oklch(0_0_0/0.35)] dark:shadow-[0_0_0_200vmax_oklch(0_0_0/0.6)]",
          )}
        />
      </motion.div>
      <BaseDialog.Popup
        ref={card}
        data-slot="tour"
        data-side={side}
        initialFocus={next}
        // Back where the focus was, or, if it was nowhere, where Base UI puts it.
        finalFocus={() =>
          returnTo.current && returnTo.current !== document.body ? returnTo.current : true
        }
        onKeyDown={onKeyDown}
        render={
          <motion.div
            // Placed by the light, every frame.
            style={{ x: cardX, y: cardY }}
            initial={reduceMotion ? { opacity: 0 } : anchoredReveal.hidden}
            animate={reduceMotion ? { opacity: 1 } : anchoredReveal.shown}
            exit={
              reduceMotion
                ? { opacity: 0, transition: CALM }
                : { ...anchoredReveal.gone, transition: REVEAL.exit }
            }
            transition={reduceMotion ? CALM : REVEAL.enter}
          />
        }
        className={cn(
          "fixed top-0 left-0 z-(--consort-z-overlay,50) w-80 max-w-[calc(100vw-24px)] rounded-consort-lg bg-consort-bg-raised p-4",
          "text-sm text-consort-fg outline-none",
          "shadow-[0_0_0_1px_var(--consort-border),var(--consort-shadow-md)]",
          ANCHORED_REVEAL,
          className,
        )}
      >
        {/* Each step's words come in as the card arrives at its part. */}
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={index}
            initial={reduceMotion ? { opacity: 0 } : reveal.hidden}
            animate={reduceMotion ? { opacity: 1 } : reveal.shown}
            exit={{ opacity: 0, transition: reduceMotion ? CALM : REVEAL.exit }}
            transition={reduceMotion ? CALM : REVEAL.enter}
            className="pe-8"
          >
            <BaseDialog.Title className="font-consort-accent text-base leading-6 text-consort-fg">
              {step.title}
            </BaseDialog.Title>
            {step.description != null && (
              <BaseDialog.Description className="mt-1 text-pretty text-consort-fg-muted">
                {step.description}
              </BaseDialog.Description>
            )}
            {step.content != null && <div className="mt-3">{step.content}</div>}
          </motion.div>
        </AnimatePresence>
        <BaseDialog.Close
          render={
            <Button
              variant="ghost"
              size="sm"
              icon={<Close />}
              label="End the tour"
              tooltip={false}
              className="absolute top-3 right-3"
            />
          }
        />
        <div className="mt-4 flex items-center gap-2">
          <Progress index={index} count={count} />
          <span className="sr-only" aria-live="polite">
            Step {index + 1} of {count}
          </span>
          <div className="ms-auto flex gap-1.5">
            {index > 0 && (
              <Button variant="ghost" size="sm" onClick={onBack}>
                Back
              </Button>
            )}
            <Button ref={next} variant="primary" size="sm" onClick={onForward}>
              {last ? "Done" : "Next"}
            </Button>
          </div>
        </div>
      </BaseDialog.Popup>
    </>
  );
}

/**
 * How far along the tour is: a dot for each step, the current one drawn out. Hand-drawn: it is
 * read at a glance, not pressed; the buttons and the arrow keys move through the steps.
 */
function Progress({ index, count }: { index: number; count: number }) {
  return (
    <div aria-hidden data-slot="tour-progress" className="flex items-center gap-1">
      {Array.from({ length: count }, (_, step) => (
        <span
          key={step}
          className={cn(
            "h-1.5 rounded-full transition-[width,background-color] duration-300 ease-consort-out motion-reduce:transition-none",
            step === index ? "w-4 bg-consort-fg" : "w-1.5 bg-consort-fg/20",
          )}
        />
      ))}
    </div>
  );
}
