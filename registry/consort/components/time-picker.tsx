"use client";

import * as React from "react";
import { Clock } from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/consort/components/popover";
import { Tooltip } from "@/registry/consort/components/tooltip";
import { Button } from "@/registry/consort/ui/button";
import { FieldButton } from "@/registry/consort/ui/field-button";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

type Size = "sm" | "md";
type Segment = "hour" | "minute" | "period";
type Period = "am" | "pm";
type Parts = { hour: number | null; minute: number | null; period: Period | null };

/** How brightly the pixels light up under the pointer: on the field and a time, on the chosen one. */
const GLOW = 0.11;
const GLOW_FILLED = 0.2;
/** A time's height in the columns, in px: the chosen one glides by this much per step. */
const ROW = 32;
/** The room above the first time and under the last, in px: enough for either to reach the middle. */
const ROOM = 96;

/** Each size: the height and radius of an Input of that size, and room for the clock button. */
const SIZES: Record<Size, string> = {
  sm: "h-8 gap-1.5 rounded-consort-md px-3 text-sm",
  md: "h-10 gap-2 rounded-consort-lg px-4 text-sm",
};

const PLACEHOLDER: Record<Segment, string> = { hour: "hh", minute: "mm", period: "--" };
const NAMES: Record<Segment, string> = { hour: "Hours", minute: "Minutes", period: "AM/PM" };
const EMPTY: Parts = { hour: null, minute: null, period: null };

type LayoutPart = { type: Segment } | { type: "literal"; text: string };
type Layout = {
  parts: LayoutPart[];
  order: Segment[];
  /** Whether `locale` counts the hours to 12, with a morning and an afternoon. */
  twelve: boolean;
  periods: Record<Period, string>;
};

/** The segments in the order `locale` writes a time, the marks between them, and its clock. */
function layoutOf(locale: string): Layout {
  const format = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" });
  const cycle = format.resolvedOptions().hourCycle;
  const twelve = cycle === "h11" || cycle === "h12";
  const period = (date: Date) =>
    format.formatToParts(date).find((part) => part.type === "dayPeriod")?.value;
  const afternoon = format.formatToParts(new Date(2026, 0, 1, 14, 30));
  const parts = afternoon.flatMap((part): LayoutPart[] => {
    if (part.type === "hour" || part.type === "minute") return [{ type: part.type }];
    if (part.type === "dayPeriod") return twelve ? [{ type: "period" }] : [];
    if (part.type === "literal")
      return [{ type: "literal", text: part.value.replace(/[‎‏]/g, "") }];
    return [];
  });
  return {
    parts,
    order: parts.flatMap((part): Segment[] => (part.type === "literal" ? [] : [part.type])),
    twelve,
    periods: {
      am: period(new Date(2026, 0, 1, 9, 0)) ?? "AM",
      pm: period(new Date(2026, 0, 1, 14, 0)) ?? "PM",
    },
  };
}

const pad = (number: number) => String(number).padStart(2, "0");

/** The parts of "14:30": on a 12-hour clock, 2, 30 and the afternoon. */
function partsOf(value: string | null | undefined, twelve: boolean): Parts {
  const match = value ? /^(\d{1,2}):(\d{2})/.exec(value) : null;
  if (!match) return EMPTY;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return EMPTY;
  return twelve
    ? { hour: hour % 12 === 0 ? 12 : hour % 12, minute, period: hour >= 12 ? "pm" : "am" }
    : { hour, minute, period: null };
}

/** The time the parts name, as "14:30", once all of them are there. */
function valueOf(parts: Parts, twelve: boolean): string | null {
  const { hour, minute, period } = parts;
  if (hour === null || minute === null) return null;
  if (!twelve) return `${pad(hour)}:${pad(minute)}`;
  if (period === null) return null;
  return `${pad((hour % 12) + (period === "pm" ? 12 : 0))}:${pad(minute)}`;
}

/** Now, in parts, its minutes brought down to the step. */
function nowParts(twelve: boolean, minuteStep: number): Parts {
  const now = new Date();
  const minute = Math.floor(now.getMinutes() / minuteStep) * minuteStep;
  return partsOf(`${now.getHours()}:${pad(minute)}`, twelve);
}

const limitsOf = (segment: "hour" | "minute", twelve: boolean) =>
  segment === "minute" ? { min: 0, max: 59 } : twelve ? { min: 1, max: 12 } : { min: 0, max: 23 };

type Typing = { segment: Segment; text: string } | null;
type EditState = { parts: Parts; typing: Typing };

/** A digit typed into the hours or the minutes, and whether the segment is now full. */
function typeDigit(state: EditState, segment: "hour" | "minute", digit: string, twelve: boolean) {
  const { max } = limitsOf(segment, twelve);
  let text = (state.typing?.segment === segment ? state.typing.text : "") + digit;
  // A digit that would overflow starts the segment over: "7" then "5" in the hours gives 5.
  if (text.length > 2 || Number(text) > max) text = digit;
  const number = Number(text);
  // Full once no other digit could follow: two of them, or one that a second would overflow.
  const full = text.length === 2 || number * 10 > max;
  // On a 12-hour clock, a lone 0 waits for its second digit: there is no hour 0.
  const hour = segment === "hour" && twelve && number === 0 ? null : number;
  const parts = { ...state.parts, [segment]: segment === "hour" ? hour : number };
  return { state: { parts, typing: full ? null : { segment, text } }, full };
}

/** The segment with its last digit erased, or null if it was already empty. */
function erase(state: EditState, segment: Segment): EditState | null {
  if (segment === "period") {
    return state.parts.period === null
      ? null
      : { parts: { ...state.parts, period: null }, typing: null };
  }
  const current =
    state.typing?.segment === segment
      ? state.typing.text
      : state.parts[segment] === null
        ? ""
        : pad(state.parts[segment]);
  if (!current) return null;
  const text = current.slice(0, -1);
  const number = text ? Number(text) : null;
  return {
    parts: { ...state.parts, [segment]: number },
    typing: text ? { segment, text } : null,
  };
}

/**
 * The segment one step up or down, going round: the minutes by `minuteStep`, to the next mark of
 * it; the morning and the afternoon swap. Empty, it starts from now.
 */
function step(
  state: EditState,
  segment: Segment,
  amount: 1 | -1,
  twelve: boolean,
  minuteStep: number,
): EditState {
  const current = state.parts[segment];
  const now = nowParts(twelve, minuteStep);
  let next: Parts[Segment];
  if (current === null) next = now[segment] ?? (segment === "period" ? "am" : 0);
  else if (segment === "period") next = current === "am" ? "pm" : "am";
  else if (segment === "minute") {
    const at = current as number;
    const mark =
      amount > 0
        ? Math.floor(at / minuteStep) * minuteStep + minuteStep
        : Math.ceil(at / minuteStep) * minuteStep - minuteStep;
    next = (mark + 60) % 60;
  } else {
    const { min, max } = limitsOf("hour", twelve);
    const span = max - min + 1;
    next = (((current as number) - min + amount + span) % span) + min;
  }
  return { parts: { ...state.parts, [segment]: next }, typing: null };
}

/**
 * The field's box: the Date Field's, which is the Input's look. A stroke that darkens under the
 * pointer, with pixels around the cursor; with the focus in it, the stroke goes dark and a faint
 * halo hugs it. Drawn here because the time is typed into segments, not into one `input`.
 */
function fieldClasses(size: Size, button: boolean, className?: string) {
  return cn(
    "relative isolate flex w-full min-w-0 cursor-text items-center overflow-hidden",
    "border border-consort-border bg-consort-bg text-consort-fg",
    "transition-[border-color,box-shadow] duration-200 ease-consort-out",
    "hover:border-consort-border-strong/50",
    "has-[[role=spinbutton]:focus]:border-consort-border-strong has-[[role=spinbutton]:focus]:ring-3 has-[[role=spinbutton]:focus]:ring-consort-ring/10",
    "data-invalid:border-consort-negative data-invalid:hover:border-consort-negative",
    "data-invalid:has-[[role=spinbutton]:focus]:border-consort-negative data-invalid:has-[[role=spinbutton]:focus]:ring-consort-negative/20",
    "aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
    // Typing, the pixels step aside; over a button, the button lights its own.
    "has-[[role=spinbutton]:focus]:[&>[data-slot=pixel-glow]]:opacity-0",
    "has-[[data-slot=field-button]:hover]:[&>[data-slot=pixel-glow]]:opacity-0",
    "[&_svg]:size-4 [&_svg]:shrink-0",
    SIZES[size],
    button && "pr-[3px]",
    className,
  );
}

/** A press on the field's padding or marks puts the focus in the first empty segment. */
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
  value: string | null;
  onChange: (value: string | null) => void;
  layout: Layout;
  minuteStep: number;
  disabled: boolean;
  readOnly: boolean;
  invalid: boolean;
};

/**
 * The segments of one time: the hours, the minutes, and the morning or afternoon on a 12-hour
 * clock. Each is a spin button that takes digits (or "a" and "p"), moves on to the next once
 * full, steps with the arrow keys and empties with Backspace. The time is reported once
 * complete, and as null while it isn't.
 */
function Segments({
  value,
  onChange,
  layout,
  minuteStep,
  disabled,
  readOnly,
  invalid,
}: SegmentsProps) {
  const { order, twelve, periods } = layout;
  const [state, setState] = React.useState<EditState>(() => ({
    parts: partsOf(value, twelve),
    typing: null,
  }));
  const { parts, typing } = state;
  const container = React.useRef<HTMLSpanElement>(null);
  // The last time reported, so a value coming back from the parent doesn't reset what is typed.
  const reported = React.useRef(value ?? null);

  React.useEffect(() => {
    if ((value ?? null) === reported.current) return;
    reported.current = value ?? null;
    setState({ parts: partsOf(value, twelve), typing: null });
  }, [value, twelve]);

  const commit = (next: EditState) => {
    setState(next);
    const time = valueOf(next.parts, twelve);
    if (time === reported.current) return;
    reported.current = time;
    onChange(time);
  };

  const after = (segment: Segment) => order[order.indexOf(segment) + 1];
  const before = (segment: Segment) => order[order.indexOf(segment) - 1];
  const focusFrom = (from: HTMLElement, segment: Segment | undefined) => {
    if (!segment) return;
    from
      .closest("[data-slot=time-field-segments]")
      ?.querySelector<HTMLElement>(`[data-segment="${segment}"]`)
      ?.focus();
  };
  const eraseFrom = (from: HTMLElement, segment: Segment) => {
    const next = erase(state, segment);
    if (next) commit(next);
    // Already empty: Backspace goes back to the segment before.
    else focusFrom(from, before(segment));
  };

  // Typed text arrives as `beforeinput`, from a keyboard or a phone's: the segments keep their
  // own text, and read the digits. A pasted "2:30 PM" fills them all at once.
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
      let at: Segment | undefined = segment;
      // The last segment filled: the focus stays there once the time is complete.
      let landed = segment;
      const text = event.data ?? event.dataTransfer?.getData("text/plain") ?? "";
      for (const char of text) {
        if (!at) break;
        let full = false;
        if (at === "period") {
          const letter = char.toLowerCase();
          const period = (["am", "pm"] as const).find(
            (key) => letter === key[0] || letter === periods[key][0]?.toLowerCase(),
          );
          if (!period) continue;
          current = { parts: { ...current.parts, period }, typing: null };
          full = true;
        } else if (/\d/.test(char)) {
          const typed = typeDigit(current, at, char, twelve);
          current = typed.state;
          full = typed.full;
        } else if (current.parts[at] !== null) {
          // A mark, such as ":", moves on once the segment has something.
          current = { ...current, typing: null };
          full = true;
        }
        landed = at;
        if (full) at = after(at);
      }
      commit(current);
      const next = at ?? landed;
      if (next !== segment) focusFrom(target, next);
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
        if (!readOnly) {
          commit(step(state, segment, event.key === "ArrowUp" ? 1 : -1, twelve, minuteStep));
        }
        break;
      // The segments always read left to right, as digits do, even in a right-to-left page.
      case "ArrowLeft":
        event.preventDefault();
        focusFrom(target, before(segment));
        break;
      case "ArrowRight":
        event.preventDefault();
        focusFrom(target, after(segment));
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
      data-slot="time-field-segments"
      className="flex items-center tabular-nums"
      dir="ltr"
    >
      {layout.parts.map((part, index) => {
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
        const empty = parts[segment] === null;
        let shown: string | null;
        if (segment === "period") shown = parts.period ? periods[parts.period] : null;
        else if (typing?.segment === segment) shown = typing.text;
        else shown = parts[segment] === null ? null : pad(parts[segment]);
        const limits = segment === "period" ? null : limitsOf(segment, twelve);
        return (
          <span
            key={segment}
            role="spinbutton"
            data-slot="time-field-segment"
            data-segment={segment}
            data-empty={empty ? "" : undefined}
            aria-label={NAMES[segment]}
            aria-valuemin={limits?.min ?? 0}
            aria-valuemax={limits?.max ?? 1}
            aria-valuenow={
              segment === "period"
                ? parts.period === null
                  ? undefined
                  : Number(parts.period === "pm")
                : (parts[segment] ?? undefined)
            }
            aria-valuetext={empty ? "Empty" : (shown ?? undefined)}
            aria-invalid={invalid || undefined}
            aria-disabled={disabled || undefined}
            aria-readonly={readOnly || undefined}
            tabIndex={disabled ? -1 : 0}
            contentEditable={!disabled && !readOnly}
            suppressContentEditableWarning
            inputMode={segment === "period" ? "text" : "numeric"}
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

export interface TimeFieldProps extends Omit<
  React.ComponentProps<"div">,
  "defaultValue" | "onChange" | "dir"
> {
  /** The time, as "14:30", when you control it. Null while it is empty or incomplete. */
  value?: string | null;
  /** The time at first, when you don't. */
  defaultValue?: string | null;
  /** Called with the time, as "14:30", once it is complete, and with null as a part is emptied. */
  onValueChange?: (value: string | null) => void;
  /** Submits the time with a form, as "14:30". */
  name?: string;
  /** The language: a 12- or 24-hour clock, the order of the parts and the marks between them. */
  locale?: string;
  /** The minutes the arrow keys move by, and the ones the Time Picker's column offers. */
  minuteStep?: number;
  /** `sm` for toolbars and dense UI, `md` everywhere else: the height of an Input of that size. */
  size?: Size;
  disabled?: boolean;
  readOnly?: boolean;
  /** Something after the time, inside the field: a FieldButton, such as the Time Picker's. */
  children?: React.ReactNode;
}

/**
 * A time typed in segments: the hours, the minutes, and the morning or the afternoon where
 * `locale` counts to 12. Each takes digits and moves on to the next once full; the arrow keys
 * step it, Backspace empties it. A phone brings its number pad. The field looks like an Input.
 *
 * To pick the time from columns instead, or as well, use the Time Picker.
 */
export function TimeField({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  name,
  locale = "en-US",
  minuteStep = 1,
  size = "md",
  disabled = false,
  readOnly = false,
  className,
  children,
  ...props
}: TimeFieldProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue);
  const value = valueProp !== undefined ? valueProp : uncontrolled;
  const layout = React.useMemo(() => layoutOf(locale), [locale]);
  const invalid = props["aria-invalid"] === true || props["aria-invalid"] === "true";

  return (
    // A press on the padding hands the focus to a segment; the keys reach the segments directly.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <div
      role="group"
      data-slot="time-field"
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
          layout={layout}
          minuteStep={minuteStep}
          disabled={disabled}
          readOnly={readOnly}
          invalid={invalid}
        />
      </div>
      {children != null && <div className="-ml-0.5 flex shrink-0 items-center">{children}</div>}
      {name && <input type="hidden" name={name} value={value ?? ""} />}
    </div>
  );
}

type Option<T> = { value: T; text: string };

/**
 * One column of the panel: a list of times to pick from, scrolling under a mask, the chosen one
 * on a dark fill that glides to it on a spring and is brought to the middle, as on a wheel. The arrow keys pick as
 * they move, as a wheel would; Home and End reach the ends; Enter closes the panel.
 */
function Column<T extends string | number>({
  label,
  options,
  selected,
  onSelect,
  onDone,
}: {
  label: string;
  options: Option<T>[];
  selected: T | null;
  onSelect: (value: T) => void;
  onDone: () => void;
}) {
  const list = React.useRef<HTMLDivElement>(null);
  const index = options.findIndex((option) => option.value === selected);
  const opened = React.useRef(false);

  // The chosen time comes to the middle: at once as the panel opens, then gliding. The columns
  // line up there, so the hours, the minutes and the half of the day read as one row.
  React.useLayoutEffect(() => {
    const node = list.current;
    if (!node || index < 0) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    node.scrollTo({
      top: 4 + index * ROW,
      behavior: opened.current && !calm ? "smooth" : "instant",
    });
    opened.current = true;
  }, [index]);

  const move = (to: number) => {
    const next = Math.max(0, Math.min(options.length - 1, to));
    onSelect(options[next].value);
    list.current
      ?.querySelectorAll<HTMLElement>("[role=option]")
      [next]?.focus({ preventScroll: true });
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>, at: number) => {
    const keys: Record<string, number> = {
      ArrowDown: at + 1,
      ArrowUp: at - 1,
      Home: 0,
      End: options.length - 1,
      PageDown: at + 6,
      PageUp: at - 6,
    };
    if (event.key in keys) {
      event.preventDefault();
      move(keys[event.key]);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (event.key === " ") onSelect(options[at].value);
      else onDone();
    }
  };

  return (
    <div
      ref={list}
      role="listbox"
      aria-label={label}
      data-slot="time-picker-column"
      className={cn(
        "relative h-56 w-16 snap-y snap-mandatory overflow-y-auto overscroll-y-contain p-1 [scrollbar-width:none]",
        // The times fade out at both ends, saying there are more.
        "[mask-image:linear-gradient(to_bottom,transparent,black_2.5rem,black_calc(100%-2.5rem),transparent)]",
      )}
    >
      {index >= 0 && (
        // The fill under the chosen time, gliding to the next on a spring.
        <span
          aria-hidden
          data-slot="time-picker-fill"
          style={{ top: 4 + ROOM, transform: `translateY(${index * ROW}px)` }}
          className={cn(
            "absolute inset-x-1 h-8 rounded-consort-md bg-consort-bg-inverse",
            "transition-transform duration-300 ease-consort-spring motion-reduce:transition-none",
          )}
        />
      )}
      <div aria-hidden style={{ height: ROOM }} />
      {options.map((option, at) => {
        const chosen = at === index;
        return (
          <div
            key={option.value}
            role="option"
            aria-selected={chosen}
            data-slot="time-picker-option"
            tabIndex={chosen || (index < 0 && at === 0) ? 0 : -1}
            onClick={() => onSelect(option.value)}
            onKeyDown={(event) => onKeyDown(event, at)}
            className={cn(
              "relative isolate grid h-8 cursor-consort-pointer snap-center place-items-center overflow-hidden rounded-consort-md",
              "text-sm text-consort-fg tabular-nums select-none",
              "transition-colors duration-200 ease-consort-out",
              "outline-2 -outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
              chosen
                ? "font-medium text-consort-fg-inverse"
                : "hover:bg-consort-fg/5 active:bg-consort-fg/10",
            )}
          >
            <PixelGlow strength={chosen ? GLOW_FILLED : GLOW} />
            {option.text}
          </div>
        );
      })}
      <div aria-hidden style={{ height: ROOM }} />
    </div>
  );
}

export type TimePickerProps = Omit<TimeFieldProps, "children">;

/**
 * A time, typed or picked: a Time Field with a clock button at its end. The button opens a panel
 * of columns, the hours, the minutes and, on a 12-hour clock, the morning or the afternoon. A
 * press picks at once and the field follows; "Now" picks the current time, and "Done", Enter or
 * a press outside closes it.
 */
export function TimePicker({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  locale = "en-US",
  minuteStep = 1,
  size = "md",
  disabled,
  readOnly,
  ...props
}: TimePickerProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue);
  const value = valueProp !== undefined ? valueProp : uncontrolled;
  const [open, setOpen] = React.useState(false);
  const field = React.useRef<HTMLDivElement>(null);
  const panel = React.useRef<HTMLDivElement>(null);
  const layout = React.useMemo(() => layoutOf(locale), [locale]);
  const { twelve, periods } = layout;
  const parts = partsOf(value, twelve);

  const change = (next: string | null) => {
    if (valueProp === undefined) setUncontrolled(next);
    onValueChange?.(next);
  };

  // A pick on an empty time fills the rest from now, at the top of the hour.
  const pick = (patch: Partial<Parts>) => {
    const now = nowParts(twelve, minuteStep);
    const base = {
      hour: parts.hour ?? now.hour,
      minute: parts.minute ?? 0,
      period: parts.period ?? now.period,
    };
    change(valueOf({ ...base, ...patch }, twelve));
  };

  const hours: Option<number>[] = twelve
    ? [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((hour) => ({ value: hour, text: pad(hour) }))
    : Array.from({ length: 24 }, (_, hour) => ({ value: hour, text: pad(hour) }));
  const minutes: Option<number>[] = Array.from({ length: Math.ceil(60 / minuteStep) }, (_, at) => ({
    value: at * minuteStep,
    text: pad(at * minuteStep),
  }));
  const halves: Option<Period>[] = [
    { value: "am", text: periods.am },
    { value: "pm", text: periods.pm },
  ];
  const done = () => setOpen(false);

  const columns: Record<Segment, React.ReactNode> = {
    hour: (
      <Column
        key="hour"
        label="Hours"
        options={hours}
        selected={parts.hour}
        onSelect={(hour) => pick({ hour })}
        onDone={done}
      />
    ),
    minute: (
      <Column
        key="minute"
        label="Minutes"
        options={minutes}
        selected={parts.minute}
        onSelect={(minute) => pick({ minute })}
        onDone={done}
      />
    ),
    period: (
      <Column
        key="period"
        label="AM/PM"
        options={halves}
        selected={parts.period}
        onSelect={(period) => pick({ period })}
        onDone={done}
      />
    ),
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <TimeField
        ref={field}
        data-slot="time-picker"
        value={value}
        onValueChange={change}
        locale={locale}
        minuteStep={minuteStep}
        size={size}
        disabled={disabled}
        readOnly={readOnly}
        {...props}
      >
        <Tooltip label="Choose time">
          <PopoverTrigger
            render={<FieldButton size={size} />}
            aria-label="Choose time"
            data-slot="time-picker-trigger"
            disabled={disabled || readOnly}
          >
            <Clock size={16} />
          </PopoverTrigger>
        </Tooltip>
      </TimeField>
      <PopoverContent
        ref={panel}
        anchor={field}
        align="end"
        data-slot="time-picker-panel"
        className="w-auto p-0"
        initialFocus={() =>
          panel.current?.querySelector<HTMLElement>('[role=option][tabindex="0"]') ?? true
        }
      >
        <div className="flex divide-x divide-consort-border">
          {layout.order.map((segment) => columns[segment])}
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-consort-border p-1.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => change(valueOf(nowParts(twelve, minuteStep), twelve))}
          >
            Now
          </Button>
          <Button size="sm" onClick={done}>
            Done
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
