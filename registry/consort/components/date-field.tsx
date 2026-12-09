"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  compareDays,
  daysInMonth,
  isOutOfRange,
  makeDate,
  toISODate,
  type DateRange,
} from "@/registry/consort/lib/dates";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

type Size = "sm" | "md";
type Segment = "day" | "month" | "year";
type Parts = Record<Segment, number | null>;

/** How brightly the pixels light up under the pointer, on the field. */
const GLOW = 0.11;

/**
 * Each size: the height and radius of an Input of that size, so the two line up in a form. With a
 * button at the end, the field leaves 3 px around it, as the Input does.
 */
const SIZES: Record<Size, { field: string; button: string }> = {
  sm: { field: "h-8 gap-1.5 rounded-consort-md px-3 text-sm", button: "pr-[3px]" },
  md: { field: "h-10 gap-2 rounded-consort-lg px-4 text-sm", button: "pr-[3px]" },
};

const PLACEHOLDER: Record<Segment, string> = { day: "dd", month: "mm", year: "yyyy" };
const NAMES: Record<Segment, string> = { day: "Day", month: "Month", year: "Year" };
const EMPTY: Parts = { day: null, month: null, year: null };

type Typing = { segment: Segment; text: string } | null;
type LayoutPart = { type: Segment } | { type: "literal"; text: string };

/** The segments in the order `locale` writes a date, with the marks between them. */
function layoutOf(locale: string): LayoutPart[] {
  const parts = new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(2026, 11, 9));
  return parts.flatMap((part): LayoutPart[] =>
    part.type === "day" || part.type === "month" || part.type === "year"
      ? [{ type: part.type as Segment }]
      : part.type === "literal"
        ? [{ type: "literal" as const, text: part.value.replace(/[\u200e\u200f]/g, "") }]
        : [],
  );
}

function partsOf(date: Date | null): Parts {
  return date
    ? { day: date.getDate(), month: date.getMonth() + 1, year: date.getFullYear() }
    : EMPTY;
}

/** The day the parts name, once all three are there and the year has its four digits. */
function dateOf(parts: Parts) {
  const { day, month, year } = parts;
  if (day === null || month === null || year === null || year < 1000) return null;
  return makeDate(year, month - 1, day);
}

/** The last day the day segment can take, given what is known of the month and the year. */
function lastDay(parts: Parts) {
  if (parts.month === null) return 31;
  // February has 29 days until the year says otherwise.
  return daysInMonth(
    parts.year !== null && parts.year >= 1000 ? parts.year : 2000,
    parts.month - 1,
  );
}

function limitOf(segment: Segment, parts: Parts) {
  return segment === "day" ? lastDay(parts) : segment === "month" ? 12 : 9999;
}

type EditState = { parts: Parts; typing: Typing };

/** A day past the end of the month comes back to its last day: 31, then February, is the 29th. */
function settle(parts: Parts): Parts {
  const last = lastDay(parts);
  return parts.day !== null && parts.day > last ? { ...parts, day: last } : parts;
}

/** A digit typed into a segment, and whether the segment is now full. */
function typeDigit(state: EditState, segment: Segment, digit: string) {
  const limit = limitOf(segment, state.parts);
  const length = segment === "year" ? 4 : 2;
  let text = (state.typing?.segment === segment ? state.typing.text : "") + digit;
  // A digit that would overflow starts the segment over: "4" then "5" in a day gives 5, not 45.
  if (text.length > length || (segment !== "year" && Number(text) > limit)) text = digit;
  const number = Number(text);
  // Full once no other digit could follow: all its digits, or one that a second would overflow.
  const full = segment === "year" ? text.length === 4 : text.length === 2 || number * 10 > limit;
  const parts = { ...state.parts, [segment]: segment !== "year" && number === 0 ? null : number };
  return { state: { parts, typing: full ? null : { segment, text } }, full };
}

/** The segment with its last digit erased, or null if it was already empty. */
function erase(state: EditState, segment: Segment): EditState | null {
  const current =
    state.typing?.segment === segment
      ? state.typing.text
      : (state.parts[segment]?.toString() ?? "");
  if (!current) return null;
  const text = current.slice(0, -1);
  const number = text && Number(text) !== 0 ? Number(text) : null;
  return { parts: { ...state.parts, [segment]: number }, typing: text ? { segment, text } : null };
}

/** The segment one step up or down, going round; empty, it starts from today. */
function step(state: EditState, segment: Segment, amount: number): EditState {
  const current = state.parts[segment];
  let next: number;
  if (current === null) next = partsOf(new Date())[segment] as number;
  else if (segment === "year") next = Math.min(9999, Math.max(1, current + amount));
  else {
    const limit = limitOf(segment, state.parts);
    next = ((current - 1 + amount + limit) % limit) + 1;
  }
  return { parts: { ...state.parts, [segment]: next }, typing: null };
}

/**
 * The field's box: a stroke on the page that darkens under the pointer, with pixels around the
 * cursor; with the focus in it, the stroke goes dark and a faint halo hugs it. The Input's look,
 * drawn here because the date is typed into segments, not into one `input`.
 */
function fieldClasses(size: Size, button: boolean, className?: string) {
  return cn(
    "group/date-field relative isolate flex w-full min-w-0 cursor-text items-center overflow-hidden",
    "border border-consort-border bg-consort-bg text-consort-fg",
    "transition-[border-color,box-shadow] duration-200 ease-consort-out",
    "hover:border-consort-border-strong/50",
    "has-[[role=spinbutton]:focus]:border-consort-border-strong has-[[role=spinbutton]:focus]:ring-3 has-[[role=spinbutton]:focus]:ring-consort-ring/10",
    // Invalid: a red stroke, focused or not, and a red halo when focused.
    "data-invalid:border-consort-negative data-invalid:hover:border-consort-negative",
    "data-invalid:has-[[role=spinbutton]:focus]:border-consort-negative data-invalid:has-[[role=spinbutton]:focus]:ring-consort-negative/20",
    "aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
    // Typing, the pixels step aside; over a button, the button lights its own.
    "has-[[role=spinbutton]:focus]:[&>[data-slot=pixel-glow]]:opacity-0",
    "has-[[data-slot=field-button]:hover]:[&>[data-slot=pixel-glow]]:opacity-0",
    "[&_svg]:size-4 [&_svg]:shrink-0",
    SIZES[size].field,
    button && SIZES[size].button,
    className,
  );
}

/**
 * A press on the field's padding or marks puts the focus in the first empty segment, or the first
 * one; a press on a segment or a button does its own thing.
 */
function focusFirst(event: React.MouseEvent<HTMLElement>) {
  const target = event.target as HTMLElement;
  if (target.closest("[role=spinbutton], button, a")) return;
  const segments = event.currentTarget.querySelectorAll<HTMLElement>("[role=spinbutton]");
  if (!segments.length) return;
  event.preventDefault();
  const empty = Array.from(segments).find((segment) => segment.dataset.empty !== undefined);
  (empty ?? segments[0]).focus();
}

type SegmentsProps = {
  value: Date | null;
  onChange: (value: Date | null) => void;
  locale: string;
  disabled: boolean;
  readOnly: boolean;
  invalid: boolean;
  /** Prefixes each segment's name, such as "Start date, day". */
  label?: string;
  /** Called once the last segment is filled, to move on to what comes next. */
  onComplete?: () => void;
};

/**
 * The segments of one date: each a spin button that takes digits, moves on to the next once full,
 * steps with the arrow keys and empties with Backspace. The date is reported once complete, and
 * as null while it isn't.
 */
function Segments({
  value,
  onChange,
  locale,
  disabled,
  readOnly,
  invalid,
  label,
  onComplete,
}: SegmentsProps) {
  const layout = React.useMemo(() => layoutOf(locale), [locale]);
  const order = layout.flatMap((part): Segment[] => (part.type === "literal" ? [] : [part.type]));
  const monthNames = React.useMemo(
    () => new Intl.DateTimeFormat(locale, { month: "long" }),
    [locale],
  );
  const [state, setState] = React.useState<EditState>(() => ({
    parts: partsOf(value),
    typing: null,
  }));
  const { parts, typing } = state;
  const container = React.useRef<HTMLSpanElement>(null);
  // The last date reported, so a value coming back from the parent doesn't reset what is typed.
  const reported = React.useRef(value ? toISODate(value) : null);

  React.useEffect(() => {
    const key = value ? toISODate(value) : null;
    if (key === reported.current) return;
    reported.current = key;
    setState({ parts: partsOf(value), typing: null });
  }, [value]);

  const commit = (next: EditState) => {
    const settled = { parts: settle(next.parts), typing: next.typing };
    setState(settled);
    const date = dateOf(settled.parts);
    const key = date ? toISODate(date) : null;
    if (key === reported.current) return;
    reported.current = key;
    onChange(date);
  };

  const after = (segment: Segment) => order[order.indexOf(segment) + 1];
  const before = (segment: Segment) => order[order.indexOf(segment) - 1];
  const focusFrom = (from: HTMLElement, segment: Segment | undefined) => {
    if (!segment) return;
    from
      .closest("[data-slot=date-field-segments]")
      ?.querySelector<HTMLElement>(`[data-segment="${segment}"]`)
      ?.focus();
  };
  const moveOn = (from: HTMLElement, segment: Segment) => {
    const next = after(segment);
    if (next) focusFrom(from, next);
    else onComplete?.();
  };
  const eraseFrom = (from: HTMLElement, segment: Segment) => {
    const next = erase(state, segment);
    if (next) commit(next);
    // Already empty: Backspace goes back to the segment before.
    else focusFrom(from, before(segment));
  };

  // Typed text arrives as `beforeinput`, from a keyboard or a phone's: the segments keep their
  // own text, and read the digits. A pasted "12/09/2026" fills all three at once.
  React.useEffect(() => {
    const element = container.current;
    if (!element) return;
    const onBeforeInput = (event: InputEvent) => {
      const target = event.target as HTMLElement;
      const segment = target.dataset?.segment as Segment | undefined;
      if (!segment) return;
      event.preventDefault();
      if (readOnly) return;
      if (event.inputType.startsWith("delete")) return eraseFrom(target, segment);
      let current = state;
      let at = segment;
      let complete = false;
      // Pasted text comes in `dataTransfer`, typed text in `data`.
      const text = event.data ?? event.dataTransfer?.getData("text/plain") ?? "";
      for (const char of text) {
        if (complete) break;
        let full = false;
        if (/\d/.test(char)) {
          const typed = typeDigit(current, at, char);
          current = typed.state;
          full = typed.full;
        } else if (current.parts[at] !== null) {
          // A mark, such as "/", moves on once the segment has something.
          current = { ...current, typing: null };
          full = true;
        }
        if (!full) continue;
        const next = after(at);
        if (next) at = next;
        else complete = true;
      }
      commit(current);
      if (at !== segment) focusFrom(target, at);
      if (complete) onComplete?.();
    };
    element.addEventListener("beforeinput", onBeforeInput);
    return () => element.removeEventListener("beforeinput", onBeforeInput);
  });

  const onKeyDown = (event: React.KeyboardEvent<HTMLSpanElement>) => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    const target = event.currentTarget;
    const segment = target.dataset.segment as Segment;
    switch (event.key) {
      case "ArrowUp":
      case "ArrowDown":
        event.preventDefault();
        if (!readOnly) commit(step(state, segment, event.key === "ArrowUp" ? 1 : -1));
        break;
      // The segments always read left to right, as digits do, even in a right-to-left page.
      case "ArrowLeft":
        event.preventDefault();
        focusFrom(target, before(segment));
        break;
      case "ArrowRight":
        event.preventDefault();
        moveOn(target, segment);
        break;
      case "Backspace":
      case "Delete":
        event.preventDefault();
        if (!readOnly) eraseFrom(target, segment);
        break;
      case "Enter":
        // Enter submits the form, as in any field; it never adds a line.
        event.preventDefault();
        target.closest("form")?.requestSubmit();
        break;
    }
  };

  return (
    <span
      ref={container}
      data-slot="date-field-segments"
      className="flex items-center tabular-nums"
      dir="ltr"
    >
      {layout.map((part, index) => {
        if (part.type === "literal") {
          return (
            <span
              key={`literal-${index}`}
              aria-hidden
              className="px-px whitespace-pre text-consort-fg-subtle"
            >
              {part.text}
            </span>
          );
        }
        const segment = part.type;
        const number = parts[segment];
        const editing = typing?.segment === segment ? typing.text : null;
        const shown =
          editing ??
          (number === null ? null : String(number).padStart(segment === "year" ? 4 : 2, "0"));
        const limit = limitOf(segment, parts);
        return (
          <span
            key={segment}
            role="spinbutton"
            data-slot="date-field-segment"
            data-segment={segment}
            data-empty={number === null ? "" : undefined}
            aria-label={label ? `${label}, ${NAMES[segment].toLowerCase()}` : NAMES[segment]}
            aria-valuemin={1}
            aria-valuemax={limit}
            aria-valuenow={number ?? undefined}
            aria-valuetext={
              number === null
                ? "Empty"
                : segment === "month"
                  ? monthNames.format(makeDate(2000, number - 1, 1))
                  : String(number)
            }
            aria-invalid={invalid || undefined}
            aria-disabled={disabled || undefined}
            aria-readonly={readOnly || undefined}
            tabIndex={disabled ? -1 : 0}
            contentEditable={!disabled && !readOnly}
            suppressContentEditableWarning
            inputMode="numeric"
            enterKeyHint="next"
            autoCorrect="off"
            spellCheck={false}
            onKeyDown={onKeyDown}
            onBlur={() =>
              setState((current) =>
                current.typing?.segment === segment ? { ...current, typing: null } : current,
              )
            }
            className={cn(
              "rounded-consort-xs px-0.5 whitespace-nowrap caret-transparent outline-none selection:bg-transparent",
              "transition-colors duration-100 ease-consort-out",
              // The segment being typed into tints, like a word selected.
              "focus:bg-consort-fg/10",
              shown === null && "text-consort-fg-muted",
            )}
          >
            {shown ?? PLACEHOLDER[segment]}
          </span>
        );
      })}
    </span>
  );
}

interface FieldBaseProps extends Omit<
  React.ComponentProps<"div">,
  "defaultValue" | "onChange" | "dir"
> {
  /** The earliest day accepted: an earlier one marks the field invalid. */
  min?: Date | null;
  /** The latest day accepted. */
  max?: Date | null;
  /** Days that aren't accepted, such as weekends: return true for them. */
  isDateDisabled?: (date: Date) => boolean;
  /** The language: the order of the day, month and year, and the marks between them. */
  locale?: string;
  /** `sm` for toolbars and dense UI, `md` everywhere else: the height of an Input of that size. */
  size?: Size;
  disabled?: boolean;
  readOnly?: boolean;
  /** Something after the date, inside the field: a FieldButton, such as the Date Picker's. */
  children?: React.ReactNode;
}

export interface DateFieldProps extends FieldBaseProps {
  /** The date, when you control it. Null while it is empty or incomplete. */
  value?: Date | null;
  /** The date at first, when you don't. */
  defaultValue?: Date | null;
  /** Called with the date once its three segments are filled, and with null as one is emptied. */
  onValueChange?: (value: Date | null) => void;
  /** Submits the date with a form, as "2026-12-09". */
  name?: string;
}

/**
 * A date typed in segments: the day, the month and the year, in the order `locale` writes them.
 * Each takes digits and moves on to the next once full; the arrow keys step it, Backspace empties
 * it. A phone brings its number pad. The field looks like an Input, and turns red on a day it
 * can't take.
 *
 * To pick the date on a calendar instead, or as well, use the Date Picker.
 */
export function DateField({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  name,
  min,
  max,
  isDateDisabled,
  locale = "en-US",
  size = "md",
  disabled = false,
  readOnly = false,
  className,
  children,
  ...props
}: DateFieldProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue);
  const value = valueProp !== undefined ? valueProp : uncontrolled;
  const refused = !!value && (isOutOfRange(value, min, max) || !!isDateDisabled?.(value));
  const invalid = refused || props["aria-invalid"] === true || props["aria-invalid"] === "true";

  return (
    // A press on the padding hands the focus to a segment; the keys reach the segments directly.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <div
      role="group"
      data-slot="date-field"
      aria-disabled={disabled || undefined}
      data-invalid={invalid ? "" : undefined}
      onMouseDown={focusFirst}
      className={fieldClasses(size, children != null, className)}
      {...props}
    >
      <PixelGlow strength={GLOW} />
      <div className="flex min-w-0 flex-1 items-center">
        <Segments
          value={value}
          onChange={(next) => {
            if (valueProp === undefined) setUncontrolled(next);
            onValueChange?.(next);
          }}
          locale={locale}
          disabled={disabled}
          readOnly={readOnly}
          invalid={invalid}
        />
      </div>
      {children != null && <div className="-ml-0.5 flex shrink-0 items-center">{children}</div>}
      {name && <input type="hidden" name={name} value={value ? toISODate(value) : ""} />}
    </div>
  );
}

export interface DateRangeFieldProps extends FieldBaseProps {
  /** The span, when you control it. Either end is null while it is empty or incomplete. */
  value?: DateRange | null;
  /** The span at first, when you don't. */
  defaultValue?: DateRange | null;
  /** Called as either end is completed or emptied. */
  onValueChange?: (value: DateRange | null) => void;
  /** Submits the first day with a form, as "2026-12-09". */
  startName?: string;
  /** Submits the last day with a form. */
  endName?: string;
}

/**
 * A span of days typed in segments: a first date, a dash, a last date. Filling the first moves on
 * to the second. The field turns red if the last comes before the first.
 */
export function DateRangeField({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  startName,
  endName,
  min,
  max,
  isDateDisabled,
  locale = "en-US",
  size = "md",
  disabled = false,
  readOnly = false,
  className,
  children,
  "aria-invalid": ariaInvalid,
  ...props
}: DateRangeFieldProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue);
  const value = valueProp !== undefined ? valueProp : uncontrolled;
  const start = value?.start ?? null;
  const end = value?.end ?? null;
  const endGroup = React.useRef<HTMLSpanElement>(null);

  const refuses = (date: Date | null) =>
    !!date && (isOutOfRange(date, min, max) || !!isDateDisabled?.(date));
  const invalid =
    refuses(start) ||
    refuses(end) ||
    (!!start && !!end && compareDays(end, start) < 0) ||
    ariaInvalid === true ||
    ariaInvalid === "true";

  const change = (next: DateRange) => {
    const settled = next.start || next.end ? next : null;
    if (valueProp === undefined) setUncontrolled(settled);
    onValueChange?.(settled);
  };

  return (
    // A press on the padding hands the focus to a segment; the keys reach the segments directly.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <div
      role="group"
      data-slot="date-range-field"
      aria-disabled={disabled || undefined}
      data-invalid={invalid ? "" : undefined}
      onMouseDown={focusFirst}
      className={fieldClasses(size, children != null, className)}
      {...props}
    >
      <PixelGlow strength={GLOW} />
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <Segments
          value={start}
          onChange={(next) => change({ start: next, end })}
          locale={locale}
          disabled={disabled}
          readOnly={readOnly}
          invalid={invalid}
          label="Start date"
          onComplete={() =>
            endGroup.current?.querySelector<HTMLElement>("[role=spinbutton]")?.focus()
          }
        />
        <span aria-hidden className="text-consort-fg-subtle">
          –
        </span>
        <span ref={endGroup} className="contents">
          <Segments
            value={end}
            onChange={(next) => change({ start, end: next })}
            locale={locale}
            disabled={disabled}
            readOnly={readOnly}
            invalid={invalid}
            label="End date"
          />
        </span>
      </div>
      {children != null && <div className="-ml-0.5 flex shrink-0 items-center">{children}</div>}
      {startName && <input type="hidden" name={startName} value={start ? toISODate(start) : ""} />}
      {endName && <input type="hidden" name={endName} value={end ? toISODate(end) : ""} />}
    </div>
  );
}
