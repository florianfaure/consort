"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion, type Transition } from "motion/react";
import { cn } from "@/lib/utils";
import { REVEAL, reveal } from "@/registry/consort/lib/motion-presets";

type Tone = "neutral" | "positive" | "warning" | "negative";

/** The items below a new one glide down to make room for it, as quickly as it rises in. */
const MAKE_ROOM: Transition = { type: "spring", bounce: 0, duration: REVEAL.enter.duration };

const SECOND = 1000;
const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["minute", 60 * SECOND],
  ["hour", 60 * 60 * SECOND],
  ["day", 24 * 60 * 60 * SECOND],
  ["week", 7 * 24 * 60 * 60 * SECOND],
];
/** Past four weeks, a moment is a date. */
const RELATIVE_LIMIT = 4 * 7 * 24 * 60 * 60 * SECOND;

// One clock for every timeline on the page, ticking each half minute.
const listeners = new Set<() => void>();
let clock: ReturnType<typeof setInterval> | undefined;
function subscribe(listener: () => void) {
  listeners.add(listener);
  clock ??= setInterval(() => listeners.forEach((notify) => notify()), 30 * SECOND);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      clearInterval(clock);
      clock = undefined;
    }
  };
}
const minute = () => Math.floor(Date.now() / (60 * SECOND)) * 60 * SECOND;

/**
 * The time, to the minute, once the page runs in the browser; `null` on the server and while the
 * page hydrates, so a moment printed at build time never disagrees with the reader's clock.
 */
function useNow() {
  return React.useSyncExternalStore(subscribe, minute, () => null);
}

/** Before the clock is known: a date, the same on the server and in the browser. */
const STATIC_DATE = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

/** "now", "5 min. ago", "yesterday", then a date: in the reader's language. */
function formatMoment(date: Date, now: number) {
  const elapsed = date.getTime() - now;
  const distance = Math.abs(elapsed);
  if (distance >= RELATIVE_LIMIT) {
    return new Intl.DateTimeFormat(undefined, {
      month: "short",
      day: "numeric",
      year: new Date(now).getFullYear() === date.getFullYear() ? undefined : "numeric",
    }).format(date);
  }
  const relative = new Intl.RelativeTimeFormat(undefined, { numeric: "auto", style: "short" });
  if (distance < UNITS[0][1]) return relative.format(0, "second");
  let unit = UNITS[0];
  for (const candidate of UNITS) if (distance >= candidate[1]) unit = candidate;
  return relative.format(Math.round(elapsed / unit[1]), unit[0]);
}

export interface TimelineProps extends React.ComponentProps<"ol"> {
  /**
   * The colour behind the timeline, which rings each marker to cut the thread around it: set
   * it when the timeline sits on another surface than the page, such as `var(--consort-bg-subtle)`.
   */
  surface?: string;
}

/**
 * What happened, in order: the activity of an issue, the history of an order. Each
 * `TimelineItem` sits on a thread, with a marker: a dot, an icon or a person.
 *
 * Give each item a `key` of its own, such as its event's id: an item added later rises in with
 * Consort's reveal, and the ones after it glide down to make room. The first items appear at
 * once.
 */
export function Timeline({ surface, className, style, children, ...props }: TimelineProps) {
  return (
    <ol
      data-slot="timeline"
      style={{ "--timeline-surface": surface, ...style } as React.CSSProperties}
      className={cn("flex flex-col", className)}
      {...props}
    >
      <AnimatePresence initial={false}>{children}</AnimatePresence>
    </ol>
  );
}

export interface TimelineItemProps extends Omit<
  React.ComponentProps<"li">,
  | "title"
  | "onDrag"
  | "onDragStart"
  | "onDragEnd"
  | "onAnimationStart"
  | "onAnimationEnd"
  | "onAnimationIteration"
  | "onTransitionEnd"
> {
  /** What happened, in a line: "**Léa** closed the issue". */
  title: React.ReactNode;
  /** When: a `Date` shows as "5 min. ago", then as a date, and updates; a string, as it is. */
  time?: Date | string;
  /** A Neume icon in the marker: what kind of event it is. */
  icon?: React.ReactNode;
  /** A person in the marker, in place of an icon: an `Avatar` of size `sm`. */
  avatar?: React.ReactNode;
  /** The marker's colour: `positive` for what went well, `negative` for what failed. */
  tone?: Tone;
  /** More under the title: a comment, a list of changes. */
  children?: React.ReactNode;
}

const DOT_TONES: Record<Tone, string> = {
  neutral: "bg-consort-border-strong",
  positive: "bg-consort-positive",
  warning: "bg-consort-warning",
  negative: "bg-consort-negative",
};

const ICON_TONES: Record<Tone, string> = {
  neutral: "border-consort-border bg-consort-bg-subtle text-consort-fg-muted",
  positive: "border-transparent bg-consort-positive/15 text-consort-fg-positive",
  warning: "border-transparent bg-consort-warning/15 text-consort-fg-warning",
  negative: "border-transparent bg-consort-negative/15 text-consort-fg-negative",
};

/** A Neume icon asked for at the marker's size: Neume draws each size on its own grid. */
function sized(icon: React.ReactNode) {
  return React.isValidElement(icon) && typeof icon.type !== "string"
    ? React.cloneElement(icon as React.ReactElement<{ size?: number }>, { size: 14 })
    : icon;
}

/**
 * One event of the timeline: its marker on the thread, a line that says what happened and when,
 * and what more there is to show under it.
 */
export function TimelineItem({
  title,
  time,
  icon,
  avatar,
  tone = "neutral",
  className,
  children,
  ...props
}: TimelineItemProps) {
  const now = useNow();
  const reduceMotion = useReducedMotion();
  const date = time instanceof Date ? time : null;

  const marker =
    avatar != null ? (
      <span className="flex size-6 rounded-full">{avatar}</span>
    ) : icon != null ? (
      <span
        className={cn(
          "flex size-6 items-center justify-center rounded-full border [&_svg]:size-3.5",
          ICON_TONES[tone],
        )}
      >
        {sized(icon)}
      </span>
    ) : (
      <span className={cn("size-2.5 rounded-full", DOT_TONES[tone])} />
    );

  return (
    <motion.li
      layout="position"
      initial="hidden"
      animate="shown"
      exit="gone"
      variants={
        reduceMotion
          ? { hidden: { opacity: 0 }, shown: { opacity: 1 }, gone: { opacity: 0 } }
          : reveal
      }
      transition={{
        ...REVEAL.enter,
        layout: reduceMotion ? { duration: 0 } : MAKE_ROOM,
      }}
      data-slot="timeline-item"
      className={cn(
        "group/item relative grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-3 pb-6 last:pb-0",
        className,
      )}
      {...props}
    >
      {/* The thread runs from the first marker's middle to the last one's, under the markers. */}
      <span
        aria-hidden
        data-slot="timeline-thread"
        className={cn(
          "absolute start-3 top-0 bottom-0 w-px -translate-x-1/2 bg-consort-border rtl:translate-x-1/2",
          "group-first/item:top-3 group-last/item:bottom-auto group-last/item:h-3 group-only/item:hidden",
        )}
      />
      <span
        aria-hidden
        data-slot="timeline-marker"
        className="relative flex h-6 items-center justify-center"
      >
        {/* A ring of the surface cuts the thread around the marker, the same gap for each. */}
        <span className="flex rounded-full ring-4 ring-(--timeline-surface,var(--consort-bg))">
          {marker}
        </span>
      </span>
      <div className="flex min-w-0 flex-col">
        <div className="flex min-h-6 flex-wrap items-baseline gap-x-2 py-0.5 text-sm/5 text-consort-fg-muted [&_b]:font-medium [&_b]:text-consort-fg [&_strong]:font-medium [&_strong]:text-consort-fg">
          <span data-slot="timeline-title">{title}</span>
          {time != null && (
            <time
              // A moment made from the clock, as "an hour ago", is never the same on the server
              // and in the browser: the browser's wins as soon as the page hydrates.
              suppressHydrationWarning
              dateTime={date?.toISOString()}
              title={date && now !== null ? date.toLocaleString() : undefined}
              className="font-consort-accent text-xs text-consort-fg-subtle tabular-nums"
            >
              {date
                ? now === null
                  ? STATIC_DATE.format(date)
                  : formatMoment(date, now)
                : String(time)}
            </time>
          )}
        </div>
        {children != null && <div className="mt-2 min-w-0 text-sm">{children}</div>}
      </div>
    </motion.li>
  );
}
