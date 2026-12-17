"use client";

import * as React from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useIsPresent,
  useMotionValue,
  useReducedMotion,
  type Transition,
  type Variants,
} from "motion/react";
import { ChevronLeft, ChevronRight } from "@neume-icons/react";
import { cn } from "@/lib/utils";
import {
  addDays,
  addMonths,
  clampDay,
  compareDays,
  daysInMonth,
  firstDayOfWeek,
  fromISODate,
  isOutOfRange,
  isSameDay,
  isSameMonth,
  makeDate,
  startOfMonth,
  toISODate,
  type DateRange,
} from "@/registry/consort/lib/dates";
import { REVEAL, reveal } from "@/registry/consort/lib/motion-presets";
import { Button } from "@/registry/consort/ui/button";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

/** The highlight gliding from day to day: quick, with barely any bounce, as in the Select. */
const GLIDE: Transition = { type: "spring", bounce: 0.1, duration: 0.3 };
const FADE_IN: Transition = { duration: 0.1, ease: "easeOut" };
const FADE_OUT: Transition = { duration: 0.15, ease: "easeOut" };
/** Reduced motion: months crossfade, the highlight jumps. */
const CALM: Transition = { duration: 0.15 };
/** How far a month slides in from the side, in px: three lifts of the reveal. */
const SHIFT = REVEAL.lift * 3;
/** How brightly the pixels light up under the pointer, on a day and on a chosen day. */
const GLOW = 0.11;
const GLOW_FILLED = 0.2;

/**
 * A month hands over sideways: the next one slides in from the side it lies on, unblurring, and
 * the last one leaves the other way, half as far and faster.
 */
const SLIDE: Variants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction * SHIFT,
    filter: `blur(${REVEAL.blur}px)`,
  }),
  center: {
    opacity: 1,
    x: 0,
    filter: "blur(0px)",
    transitionEnd: { filter: "none" },
    transition: REVEAL.enter,
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: (-direction * SHIFT) / 2,
    filter: `blur(${REVEAL.blur}px)`,
    transition: REVEAL.exit,
  }),
};
const CALM_SLIDE: Variants = {
  enter: { opacity: 0 },
  center: { opacity: 1, transition: CALM },
  exit: { opacity: 0, transition: CALM },
};

/** The days, the months and the years take each other's place with Consort's reveal: they rise. */
const VIEW: Variants = {
  hidden: reveal.hidden,
  shown: { ...reveal.shown, transition: REVEAL.enter },
  gone: { ...reveal.gone, transition: REVEAL.exit },
};
const CALM_VIEW: Variants = {
  hidden: { opacity: 0 },
  shown: { opacity: 1, transition: CALM },
  gone: { opacity: 0, transition: CALM },
};

/** The years offered at once, on a page of the same grid as the months. */
const YEARS = 12;

type View = "days" | "months" | "years";

/**
 * Today, as "2026-12-09". Null while the page hydrates: a page rendered on a server, or built
 * days ago, would otherwise disagree with the browser about which day it is.
 */
const noSubscription = () => () => {};
function useToday() {
  const key = React.useSyncExternalStore(
    noSubscription,
    () => toISODate(new Date()),
    () => null,
  );
  return React.useMemo(() => (key ? fromISODate(key) : null), [key]);
}

interface CalendarBaseProps extends Omit<
  React.ComponentProps<"div">,
  "defaultValue" | "onChange" | "children"
> {
  /** The month shown, when you control it. Any day of the month will do. */
  month?: Date;
  /** The month shown at first, when you don't: by default the chosen day's, or today's. */
  defaultMonth?: Date;
  /** Called with the first day of the month, as people move to another one. */
  onMonthChange?: (month: Date) => void;
  /** The earliest day that can be picked. */
  min?: Date | null;
  /** The latest day that can be picked. */
  max?: Date | null;
  /** Days that can't be picked, such as weekends: return true for them. */
  isDateDisabled?: (date: Date) => boolean;
  /** The language of the month and day names, and the day weeks start on. */
  locale?: string;
}

export interface CalendarSingleProps extends CalendarBaseProps {
  /** `single` picks one day; `range` picks a first and a last. */
  mode?: "single";
  /** The chosen day, when you control it. */
  value?: Date | null;
  /** The day chosen at first, when you don't. */
  defaultValue?: Date | null;
  /** Called with the day people pick. */
  onValueChange?: (value: Date | null) => void;
}

export interface CalendarRangeProps extends CalendarBaseProps {
  mode: "range";
  /** The chosen span, when you control it. */
  value?: DateRange | null;
  /** The span chosen at first, when you don't. */
  defaultValue?: DateRange | null;
  /**
   * Called as the span is picked: once with its first day and no end, once complete. A third
   * press starts a new span.
   */
  onValueChange?: (value: DateRange | null) => void;
}

export type CalendarProps = CalendarSingleProps | CalendarRangeProps;

type AnyValue = Date | DateRange | null;

/**
 * A month of days to pick from: one day, or a span from a first day to a last. Under the pointer
 * a highlight glides from day to day with pixels lit around the cursor; the chosen day fills with
 * the inverse ink, and a span joins its ends with a band. Today carries a pixel under its number.
 * Months hand over sideways, from the side they lie on.
 *
 * The month and the year in the header open a grid of months, or of years, to jump far at once.
 *
 * The arrow keys move a day or a week, Page Up and Page Down a month, with Shift a year. The
 * names and the first day of the week follow `locale`.
 */
export function Calendar(props: CalendarProps) {
  const {
    mode = "single",
    value: valueProp,
    defaultValue = null,
    onValueChange,
    month: monthProp,
    defaultMonth,
    onMonthChange,
    min,
    max,
    isDateDisabled,
    locale = "en-US",
    className,
    ref,
    ...rest
  } = props as CalendarBaseProps & {
    mode?: "single" | "range";
    value?: AnyValue;
    defaultValue?: AnyValue;
    onValueChange?: (value: AnyValue) => void;
  };
  const range = mode === "range";
  const reduceMotion = useReducedMotion() ?? false;
  const root = React.useRef<HTMLDivElement>(null);
  const setRoot = React.useCallback(
    (element: HTMLDivElement | null) => {
      root.current = element;
      if (typeof ref === "function") ref(element);
      else if (ref) ref.current = element;
    },
    [ref],
  );
  const titleId = React.useId();
  const today = useToday();

  const [uncontrolled, setUncontrolled] = React.useState<AnyValue>(defaultValue);
  const value = valueProp !== undefined ? valueProp : uncontrolled;
  const single = range ? null : (value as Date | null);
  const span = range ? (value as DateRange | null) : null;
  const chosen = single ?? span?.start ?? null;

  const [monthState, setMonthState] = React.useState<Date | null>(() => {
    const initial = defaultMonth ?? chosen;
    return initial ? startOfMonth(initial) : null;
  });
  const month = monthProp
    ? startOfMonth(monthProp)
    : (monthState ?? (today ? startOfMonth(today) : null));

  const [focused, setFocused] = React.useState<Date | null>(null);
  const [hovered, setHovered] = React.useState<Date | null>(null);
  const [keyboard, setKeyboard] = React.useState(false);
  const [direction, setDirection] = React.useState(1);
  const [view, setView] = React.useState<View>("days");
  const [yearPage, setYearPage] = React.useState(0);
  const pickerId = React.useId();
  // What takes the focus once it is on screen: a day reached with the keys, or the way back.
  const focusRequest = React.useRef<string | null>(null);

  const weekStart = React.useMemo(() => firstDayOfWeek(locale), [locale]);
  const formats = React.useMemo(
    () => ({
      title: new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }),
      month: new Intl.DateTimeFormat(locale, { month: "long" }),
      shortMonth: new Intl.DateTimeFormat(locale, { month: "short" }),
      year: new Intl.DateTimeFormat(locale, { year: "numeric" }),
      day: new Intl.DateTimeFormat(locale, { dateStyle: "full" }),
      narrow: new Intl.DateTimeFormat(locale, { weekday: "narrow" }),
      long: new Intl.DateTimeFormat(locale, { weekday: "long" }),
    }),
    [locale],
  );

  const isDisabled = (date: Date) => isOutOfRange(date, min, max) || !!isDateDisabled?.(date);

  // The day that takes the focus when tabbing in: the last one focused, the chosen one, today,
  // or the 1st, whichever is in the month shown.
  const tabDay =
    (month && [focused, chosen, today].find((day) => day && isSameMonth(day, month))) || month;

  const goToMonth = (next: Date) => {
    const target = startOfMonth(next);
    if (month && isSameMonth(target, month)) return;
    setDirection(month && compareDays(target, month) < 0 ? -1 : 1);
    if (monthProp === undefined) setMonthState(target);
    onMonthChange?.(target);
  };

  const moveFocus = (next: Date) => {
    const day = clampDay(next, min, max);
    setFocused(day);
    if (month && !isSameMonth(day, month)) goToMonth(day);
    focusRequest.current = `[data-present] [data-slot=calendar-day][data-date="${toISODate(day)}"]`;
  };

  // A day reached with the keys takes the focus once it is on screen, in the new month if the
  // keys left the old one.
  React.useEffect(() => {
    const selector = focusRequest.current;
    if (!selector) return;
    const target = root.current?.querySelector<HTMLElement>(selector);
    if (!target) return;
    focusRequest.current = null;
    target.focus();
  });

  const commit = (next: AnyValue) => {
    if (valueProp === undefined) setUncontrolled(next);
    onValueChange?.(next);
  };

  const select = (day: Date) => {
    if (isDisabled(day)) return;
    setFocused(day);
    if (!range) return commit(day);
    if (!span?.start || span.end) return commit({ start: day, end: null });
    const [start, end] = compareDays(day, span.start) < 0 ? [day, span.start] : [span.start, day];
    commit({ start, end });
  };

  // Halfway through a span, the band follows the pointer, or the keys, to show what it would be.
  const pending = range && !!span?.start && !span.end;
  const preview = pending ? (hovered ?? (keyboard ? focused : null)) : null;
  let bandStart = span?.start ?? null;
  let bandEnd = span?.end ?? preview;
  if (bandStart && bandEnd && compareDays(bandEnd, bandStart) < 0) {
    [bandStart, bandEnd] = [bandEnd, bandStart];
  }
  const hasBand = !!bandStart && !!bandEnd && !isSameDay(bandStart, bandEnd);

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    const current = fromISODate(target.dataset.date ?? "");
    if (!current) return;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const column = (current.getDay() - weekStart + 7) % 7;
    const moves: Record<string, () => Date> = {
      ArrowLeft: () => addDays(current, rtl ? 1 : -1),
      ArrowRight: () => addDays(current, rtl ? -1 : 1),
      ArrowUp: () => addDays(current, -7),
      ArrowDown: () => addDays(current, 7),
      Home: () => addDays(current, -column),
      End: () => addDays(current, 6 - column),
      PageUp: () => addMonths(current, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(current, event.shiftKey ? 12 : 1),
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    setKeyboard(true);
    moveFocus(move());
  };

  const previousDisabled = !!month && !!min && compareDays(addDays(month, -1), min) < 0;
  const nextDisabled = !!month && !!max && compareDays(addMonths(month, 1), max) > 0;
  const step = (months: number) => {
    if (!month) return;
    const next = addMonths(month, months);
    goToMonth(next);
    // The day that takes Tab follows, the same day of the new month if there is one.
    if (focused) setFocused(clampDay(addMonths(focused, months), min, max));
  };

  const year = month?.getFullYear() ?? 0;

  /** Opens the months or the years in place of the days, or goes back to the days. */
  const toggleView = (next: Exclude<View, "days">) => {
    if (view === next) return setView("days");
    if (next === "years") setYearPage(Math.floor(year / YEARS) * YEARS);
    setView(next);
  };

  /** Back to the days, with the focus on the day that takes Tab, or on the button that opened. */
  const backToDays = (focus: "day" | "button") => {
    focusRequest.current =
      focus === "day"
        ? '[data-present] [data-slot=calendar-day][tabindex="0"]'
        : `[data-calendar-view="${view}"]`;
    setView("days");
  };

  const pickMonth = (picked: number) => {
    goToMonth(clampDay(makeDate(year, picked, 1), min, max));
    backToDays("day");
  };
  const pickYear = (picked: number) => {
    goToMonth(clampDay(makeDate(picked, month?.getMonth() ?? 0, 1), min, max));
    backToDays("day");
  };

  // The arrows move a month among the days, a year among the months, a page among the years.
  const minYear = min?.getFullYear();
  const maxYear = max?.getFullYear();
  const arrows = {
    days: {
      previous: "Previous month",
      next: "Next month",
      previousDisabled,
      nextDisabled,
      step,
    },
    months: {
      previous: "Previous year",
      next: "Next year",
      previousDisabled: minYear !== undefined && year - 1 < minYear,
      nextDisabled: maxYear !== undefined && year + 1 > maxYear,
      step: (years: number) => month && goToMonth(clampDay(addMonths(month, years * 12), min, max)),
    },
    years: {
      previous: "Previous years",
      next: "Next years",
      previousDisabled: minYear !== undefined && yearPage - 1 < minYear,
      nextDisabled: maxYear !== undefined && yearPage + YEARS > maxYear,
      step: (pages: number) => {
        setDirection(pages);
        setYearPage((page) => page + pages * YEARS);
      },
    },
  }[view];

  const options: Option[] =
    !month || view === "days"
      ? []
      : view === "months"
        ? Array.from({ length: 12 }, (_, index) => {
            const first = makeDate(year, index, 1);
            const last = makeDate(year, index, daysInMonth(year, index));
            return {
              value: index,
              label: formats.shortMonth.format(first),
              name: formats.title.format(first),
              chosen: index === month.getMonth(),
              current: !!today && isSameMonth(today, first),
              disabled:
                (!!min && compareDays(last, min) < 0) || (!!max && compareDays(first, max) > 0),
            };
          })
        : Array.from({ length: YEARS }, (_, index) => {
            const value = yearPage + index;
            const label = formats.year.format(makeDate(value, 0, 1));
            return {
              value,
              label,
              name: label,
              chosen: value === year,
              current: today?.getFullYear() === value,
              disabled:
                (minYear !== undefined && value < minYear) ||
                (maxYear !== undefined && value > maxYear),
            };
          });

  // The month and the year, in the order the language writes them.
  const yearFirst = React.useMemo(() => {
    const parts = formats.title.formatToParts(new Date(2026, 0, 1)).map((part) => part.type);
    return parts.indexOf("year") < parts.indexOf("month");
  }, [formats]);
  const monthName = month ? formats.month.format(month) : "";
  const yearName =
    view === "years"
      ? `${formats.year.format(makeDate(yearPage, 0, 1))}\u2013${formats.year.format(makeDate(yearPage + YEARS - 1, 0, 1))}`
      : month
        ? formats.year.format(month)
        : "";

  // The days of the week, in order, from the first: any week will do.
  const weekdays = React.useMemo(() => {
    const sunday = new Date(2023, 0, 1);
    return Array.from({ length: 7 }, (_, index) => addDays(sunday, (weekStart + index) % 7));
  }, [weekStart]);

  // Six weeks, always: the calendar keeps its height from one month to the next.
  const weeks = React.useMemo(() => {
    if (!month) return [];
    const offset = (month.getDay() - weekStart + 7) % 7;
    const first = addDays(month, -offset);
    return Array.from({ length: 6 }, (_, week) =>
      Array.from({ length: 7 }, (_, day) => addDays(first, week * 7 + day)),
    );
  }, [month, weekStart]);

  const monthKey = month ? toISODate(month) : "none";
  const variants = reduceMotion ? CALM_SLIDE : SLIDE;

  const renderDay = (date: Date, column: number) => {
    const key = toISODate(date);
    if (!month || !isSameMonth(date, month)) {
      return (
        <div key={key} role="gridcell" className="grid size-9 place-items-center">
          <span aria-hidden className="text-sm text-consort-fg-subtle/50 tabular-nums">
            {date.getDate()}
          </span>
        </div>
      );
    }
    const disabled = isDisabled(date);
    const filled =
      isSameDay(date, single) || isSameDay(date, span?.start) || isSameDay(date, span?.end);
    const isToday = isSameDay(date, today);
    const inBand =
      hasBand &&
      !!bandStart &&
      !!bandEnd &&
      compareDays(date, bandStart) >= 0 &&
      compareDays(date, bandEnd) <= 0;
    const band = !inBand
      ? null
      : isSameDay(date, bandStart)
        ? "start"
        : isSameDay(date, bandEnd)
          ? "end"
          : "middle";
    // The band rounds off at the edges of a week and of the month.
    const roundStart = column === 0 || date.getDate() === 1;
    const roundEnd =
      column === 6 || date.getDate() === daysInMonth(date.getFullYear(), date.getMonth());

    return (
      <div
        key={key}
        role="gridcell"
        aria-selected={filled || inBand}
        data-slot="calendar-cell"
        className="relative size-9"
      >
        {band && (
          <span
            aria-hidden
            data-slot="calendar-range"
            className={cn(
              "absolute inset-y-0 -z-20 bg-consort-bg-muted",
              band === "start"
                ? "start-1/2 end-0"
                : band === "end"
                  ? "start-0 end-1/2"
                  : "inset-x-0",
              roundStart && band !== "start" && "rounded-s-consort-md",
              roundEnd && band !== "end" && "rounded-e-consort-md",
            )}
          />
        )}
        <CellButton
          data-slot="calendar-day"
          data-date={key}
          tabIndex={!!tabDay && isSameDay(date, tabDay) ? 0 : -1}
          aria-label={formats.day.format(date)}
          aria-current={isToday ? "date" : undefined}
          current={isToday}
          filled={filled}
          disabled={disabled}
          onClick={() => select(date)}
          onFocus={() => setFocused(date)}
          onHover={(over) => {
            setKeyboard(false);
            setHovered(over ? date : null);
          }}
          className="size-9"
        >
          {date.getDate()}
        </CellButton>
      </div>
    );
  };

  return (
    <div
      ref={setRoot}
      data-slot="calendar"
      className={cn("w-fit text-consort-fg select-none", className)}
      {...rest}
    >
      <div className="flex items-center gap-1 pb-2">
        <Button
          variant="ghost"
          size="sm"
          icon={<ChevronLeft className="rtl:-scale-x-100" />}
          label={arrows.previous}
          // Read at a glance beside the month: a tooltip would only cover the days.
          tooltip={false}
          disabled={arrows.previousDisabled || !month}
          onClick={() => arrows.step(-1)}
          className="text-consort-fg-muted hover:text-consort-fg"
        />
        <div
          className={cn(
            "flex h-8 flex-1 items-center justify-center overflow-x-clip",
            yearFirst && "flex-row-reverse",
          )}
        >
          <span id={titleId} aria-live="polite" className="sr-only">
            {month ? formats.title.format(month) : ""}
          </span>
          <Button
            variant="ghost"
            size="sm"
            data-calendar-view="months"
            aria-label={`Choose month, ${monthName}`}
            aria-expanded={view === "months"}
            aria-controls={view === "months" ? pickerId : undefined}
            disabled={!month}
            onClick={() => toggleView("months")}
            className={VIEW_BUTTON}
          >
            <Rolling text={monthName} direction={direction} variants={variants} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            data-calendar-view="years"
            aria-label={`Choose year, ${yearName}`}
            aria-expanded={view === "years"}
            aria-controls={view === "years" ? pickerId : undefined}
            disabled={!month}
            onClick={() => toggleView("years")}
            className={VIEW_BUTTON}
          >
            <Rolling text={yearName} direction={direction} variants={variants} />
          </Button>
        </div>
        <Button
          variant="ghost"
          size="sm"
          icon={<ChevronRight className="rtl:-scale-x-100" />}
          label={arrows.next}
          tooltip={false}
          disabled={arrows.nextDisabled || !month}
          onClick={() => arrows.step(1)}
          className="text-consort-fg-muted hover:text-consort-fg"
        />
      </div>
      {/* The days, the months or the years: each keeps the height of six weeks and their names. */}
      <div className="relative h-62">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div
            key={view}
            variants={reduceMotion ? CALM_VIEW : VIEW}
            initial="hidden"
            animate="shown"
            exit="gone"
          >
            {view === "days" ? (
              <div role="grid" aria-labelledby={titleId} data-slot="calendar-grid">
                <div role="row" className="flex">
                  {weekdays.map((day) => (
                    <div
                      key={day.getDay()}
                      role="columnheader"
                      aria-label={formats.long.format(day)}
                      className="grid h-8 w-9 place-items-center font-consort-accent text-xs text-consort-fg-subtle"
                    >
                      {formats.narrow.format(day)}
                    </div>
                  ))}
                </div>
                {/* The months slide inside this box, which keeps the height of six weeks. */}
                <div
                  className="relative h-54 overflow-hidden"
                  onPointerLeave={() => setHovered(null)}
                >
                  <AnimatePresence initial={false} mode="popLayout" custom={direction}>
                    {month && (
                      <MonthGrid
                        key={monthKey}
                        weeks={weeks}
                        direction={direction}
                        variants={variants}
                        reduceMotion={reduceMotion}
                        onKeyDown={onKeyDown}
                        renderDay={renderDay}
                      />
                    )}
                  </AnimatePresence>
                </div>
              </div>
            ) : (
              <PickerGrid
                id={pickerId}
                label={view === "months" ? "Months" : "Years"}
                options={options}
                reduceMotion={reduceMotion}
                onPick={view === "months" ? pickMonth : pickYear}
                onCancel={() => backToDays("button")}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/** The month and the year in the header: quiet words that open their grid, tinted while open. */
const VIEW_BUTTON = "px-2 font-consort-accent text-sm font-medium aria-expanded:bg-consort-fg/6";

/** Words that hand over sideways as they change, like the months below them. */
function Rolling({
  text,
  direction,
  variants,
}: {
  text: string;
  direction: number;
  variants: Variants;
}) {
  return (
    <span className="relative inline-flex">
      <AnimatePresence initial={false} mode="popLayout" custom={direction}>
        <motion.span
          key={text}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          className="whitespace-nowrap"
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

type Highlighter = {
  /** Brings the highlight under a button, or fades it out. */
  moveTo: (button: HTMLElement | null) => void;
  /** Once the focus leaves a button: the highlight goes back under the pointer, or out. */
  settle: () => void;
  /** The pointer left the grid: moved with the keys, the highlight stays on the focused button. */
  leave: (grid: HTMLElement) => void;
};

/** The highlight of the grid a button is in. */
const HighlightContext = React.createContext<Highlighter | null>(null);

/**
 * The highlight that glides under the button the pointer is over, or the one the keys reach.
 * `cellOf` gives the box it covers: a day's cell, or the button itself.
 */
function useHighlight(reduceMotion: boolean, cellOf: (button: HTMLElement) => HTMLElement | null) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const width = useMotionValue(0);
  const height = useMotionValue(0);
  const opacity = useMotionValue(0);
  // The button under the pointer, to come back to once the focus leaves one.
  const hovered = React.useRef<HTMLElement | null>(null);
  const highlighter = React.useMemo<Highlighter>(() => {
    const place = (button: HTMLElement | null) => {
      const cell = button && cellOf(button);
      if (!cell) {
        animate(opacity, 0, FADE_OUT);
        return;
      }
      width.jump(cell.offsetWidth);
      height.jump(cell.offsetHeight);
      if (!reduceMotion && opacity.get() > 0.05) {
        animate(x, cell.offsetLeft, GLIDE);
        animate(y, cell.offsetTop, GLIDE);
      } else {
        x.jump(cell.offsetLeft);
        y.jump(cell.offsetTop);
      }
      animate(opacity, 1, FADE_IN);
    };
    return {
      moveTo: (button) => {
        hovered.current = button;
        place(button);
      },
      settle: () => place(hovered.current),
      leave: (grid) => {
        hovered.current = null;
        const focused = document.activeElement as HTMLElement | null;
        const keyed = focused && grid.contains(focused) && focused.matches("button:focus-visible");
        place(keyed ? focused : null);
      },
    };
  }, [reduceMotion, cellOf, x, y, width, height, opacity]);
  return { style: { x, y, width, height, opacity }, highlighter };
}

/**
 * A day, a month or a year to pick. Under the pointer, or reached with the keys, the grid's
 * highlight glides to it; chosen, it fills with the inverse ink, which springs in. The current
 * one, today's, carries a pixel under its words.
 */
function CellButton({
  current,
  filled,
  disabled,
  onHover,
  onClick,
  onFocus,
  onBlur,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"button">, "disabled"> & {
  current: boolean;
  filled: boolean;
  disabled: boolean;
  /** Called as the pointer comes over it, with false if it can't be picked. */
  onHover?: (over: boolean) => void;
}) {
  const highlight = React.useContext(HighlightContext);
  return (
    <button
      type="button"
      aria-disabled={disabled || undefined}
      onClick={(event) => {
        if (!disabled) onClick?.(event);
      }}
      onFocus={(event) => {
        onFocus?.(event);
        if (event.currentTarget.matches(":focus-visible") && !disabled) {
          highlight?.moveTo(event.currentTarget);
        }
      }}
      onBlur={(event) => {
        onBlur?.(event);
        highlight?.settle();
      }}
      onPointerEnter={(event) => {
        onHover?.(!disabled);
        highlight?.moveTo(disabled ? null : event.currentTarget);
      }}
      onPointerUp={(event) => {
        // A finger brings the highlight for its press only; a cursor keeps it while over.
        if (event.pointerType !== "mouse") highlight?.moveTo(null);
      }}
      className={cn(
        "relative isolate grid place-items-center overflow-hidden rounded-consort-md",
        "text-sm text-consort-fg tabular-nums",
        "cursor-consort-pointer transition-[color,scale] duration-150 ease-consort-out active:scale-90 motion-reduce:active:scale-100",
        "outline-2 -outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
        (filled || current) && "font-medium",
        filled && "text-consort-fg-inverse",
        disabled && "cursor-not-allowed text-consort-fg-subtle opacity-50 active:scale-100",
        className,
      )}
      {...props}
    >
      {!disabled && <PixelGlow strength={filled ? GLOW_FILLED : GLOW} />}
      {filled && (
        // The fill springs in as it is chosen.
        <span
          aria-hidden
          data-slot="calendar-day-fill"
          className={cn(
            "absolute inset-0 -z-20 rounded-[inherit] bg-consort-bg-inverse",
            "transition-[scale,opacity] duration-300 ease-consort-spring starting:scale-75 starting:opacity-0",
            "motion-reduce:transition-none",
          )}
        />
      )}
      {children}
      {current && (
        // Today, or this month, or this year: one pixel under the words, in their ink.
        <span
          aria-hidden
          data-slot="calendar-today"
          className="absolute bottom-1 left-1/2 size-1 -translate-x-1/2 bg-current"
        />
      )}
    </button>
  );
}

/** The highlight covers a day's whole cell, which the band of a span also fills. */
const dayCell = (button: HTMLElement) => button.parentElement;
/** The highlight covers a month or a year itself. */
const ownBox = (button: HTMLElement) => button;

/**
 * One month's weeks, with the highlight that glides under the day the pointer is over, or the
 * one the keys reach. Leaving, the month can't be focused or read: the next one has taken over.
 */
function MonthGrid({
  weeks,
  direction,
  variants,
  reduceMotion,
  onKeyDown,
  renderDay,
}: {
  weeks: Date[][];
  direction: number;
  variants: Variants;
  reduceMotion: boolean;
  onKeyDown: (event: React.KeyboardEvent<HTMLDivElement>) => void;
  renderDay: (date: Date, column: number) => React.ReactNode;
}) {
  const present = useIsPresent();
  const { style, highlighter } = useHighlight(reduceMotion, dayCell);

  return (
    <motion.div
      role="rowgroup"
      data-present={present ? "" : undefined}
      aria-hidden={!present || undefined}
      inert={!present}
      custom={direction}
      variants={variants}
      initial="enter"
      animate="center"
      exit="exit"
      onKeyDown={onKeyDown}
      onPointerLeave={(event) => highlighter.leave(event.currentTarget)}
      // `isolate`: the band and the highlight sit under the days, inside the month.
      className="relative isolate flex flex-col"
    >
      <motion.span
        aria-hidden
        data-slot="calendar-highlight"
        style={style}
        className="pointer-events-none absolute top-0 left-0 -z-10 rounded-consort-md bg-consort-fg/6"
      />
      <HighlightContext.Provider value={highlighter}>
        {weeks.map((week) => (
          <div key={toISODate(week[0])} role="row" className="flex">
            {week.map((date, column) => renderDay(date, column))}
          </div>
        ))}
      </HighlightContext.Provider>
    </motion.div>
  );
}

type Option = {
  value: number;
  /** Its words in the grid: "Dec", "2026". */
  label: string;
  /** Its full name for assistive tech: "December 2026". */
  name: string;
  chosen: boolean;
  current: boolean;
  disabled: boolean;
};

/**
 * Twelve months, or twelve years, in four rows of three, in place of the days. The one shown is
 * filled, and takes the focus as the grid opens; the arrow keys move between them, Escape goes
 * back to the days.
 */
function PickerGrid({
  id,
  label,
  options,
  reduceMotion,
  onPick,
  onCancel,
}: {
  id: string;
  label: string;
  options: Option[];
  reduceMotion: boolean;
  onPick: (value: number) => void;
  onCancel: () => void;
}) {
  const grid = React.useRef<HTMLDivElement>(null);
  const { style, highlighter } = useHighlight(reduceMotion, ownBox);
  const tabbable =
    options.find((option) => option.chosen && !option.disabled) ??
    options.find((option) => !option.disabled);

  // Opening, the focus goes to the month or the year shown.
  React.useEffect(() => {
    grid.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  }, []);

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      // Back to the days, without closing a popover the calendar sits in.
      event.preventDefault();
      event.stopPropagation();
      onCancel();
      return;
    }
    const buttons = [...event.currentTarget.querySelectorAll<HTMLElement>("button")];
    const index = buttons.indexOf(event.target as HTMLElement);
    if (index < 0) return;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const moves: Record<string, number> = {
      ArrowLeft: rtl ? 1 : -1,
      ArrowRight: rtl ? -1 : 1,
      ArrowUp: -3,
      ArrowDown: 3,
      Home: -index,
      End: buttons.length - 1 - index,
    };
    const move = moves[event.key];
    if (move === undefined) return;
    event.preventDefault();
    buttons[Math.min(Math.max(index + move, 0), buttons.length - 1)]?.focus();
  };

  return (
    // The keys move between the buttons it holds: the group only listens for them.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <div
      ref={grid}
      id={id}
      role="group"
      aria-label={label}
      data-slot="calendar-picker"
      onKeyDown={onKeyDown}
      onPointerLeave={(event) => highlighter.leave(event.currentTarget)}
      className="relative isolate grid h-62 w-63 grid-cols-3 grid-rows-4 place-items-center"
    >
      <motion.span
        aria-hidden
        data-slot="calendar-highlight"
        style={style}
        className="pointer-events-none absolute top-0 left-0 -z-10 rounded-consort-md bg-consort-fg/6"
      />
      <HighlightContext.Provider value={highlighter}>
        {options.map((option) => (
          <CellButton
            key={option.value}
            data-slot="calendar-option"
            tabIndex={option === tabbable ? 0 : -1}
            aria-label={option.name}
            aria-pressed={option.chosen}
            current={option.current}
            filled={option.chosen}
            disabled={option.disabled}
            onClick={() => onPick(option.value)}
            className="h-10 w-19"
          >
            {option.label}
          </CellButton>
        ))}
      </HighlightContext.Provider>
    </div>
  );
}
