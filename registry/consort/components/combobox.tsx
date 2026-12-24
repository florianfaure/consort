"use client";

import * as React from "react";
import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useIsPresent,
  useReducedMotion,
  type Transition,
} from "motion/react";
import { Check, ChevronDown, Close } from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { playSound } from "@/registry/consort/lib/sounds";
import { ScrollArea } from "@/registry/consort/components/scroll-area";
import { Tooltip } from "@/registry/consort/components/tooltip";
import { Chip, ChipRemove } from "@/registry/consort/ui/chip";
import { FieldButton } from "@/registry/consort/ui/field-button";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";
import { scrollFadeMask } from "@/registry/consort/ui/scroll-fade";
import { LIST_ITEM, ListItemContent, type ListItemSlots } from "@/registry/consort/ui/list-item";
import { ANCHORED_REVEAL, REVEAL, anchoredReveal } from "@/registry/consort/lib/motion-presets";

/** The icons' size, in px: Neume draws each size on its own grid, so it is asked for, not scaled. */
const ICON_SIZE = 16;

/**
 * The field's icon, from Neume, asked for at its size. Anything else, an HTML or SVG element
 * included, is left as it is, fitted by CSS.
 */
function sized(icon: React.ReactNode) {
  return React.isValidElement(icon) && typeof icon.type !== "string"
    ? React.cloneElement(icon as React.ReactElement<{ size?: number }>, { size: ICON_SIZE })
    : icon;
}

/** The highlight gliding from option to option: quick, with barely any bounce. */
const GLIDE: Transition = { type: "spring", bounce: 0.1, duration: 0.3 };
/** The highlight fades in on the first option it reaches, and out once none is highlighted. */
const FADE_IN: Transition = { duration: 0.1, ease: "easeOut" };
const FADE_OUT: Transition = { duration: 0.15, ease: "easeOut" };
/** Reduced motion: the list fades, the highlight jumps. */
const CALM: Transition = { duration: 0.15 };
/** How brightly the pixels light up under the pointer, on the field, its buttons and the options. */
const GLOW = 0.11;

type Size = "sm" | "md";

/**
 * Each size: the height and radius of a Button of that size, as on the Input. The field's
 * buttons sit 3 px from the stroke all around, concentric with its corners.
 *
 * With several values the field grows a row at a time. Its chips sit as far from the stroke as
 * its buttons do, and the text that follows them starts where the placeholder would.
 */
const SIZES: Record<
  Size,
  {
    field: string;
    start: string;
    button: string;
    chips: string;
    row: string;
    after: string;
  }
> = {
  sm: {
    field: "h-8 gap-1.5 rounded-consort-md pl-3 text-sm",
    start: "pl-2.5",
    button: "size-6 rounded-consort-sm",
    chips: "min-h-8 gap-1.5 rounded-consort-md pl-[5px] text-sm",
    row: "h-[30px]",
    after: "pl-[7px]",
  },
  md: {
    field: "h-10 gap-2 rounded-consort-lg pl-4 text-sm",
    start: "pl-3",
    button: "size-8 rounded-consort-md",
    chips: "min-h-10 gap-2 rounded-consort-lg pl-[7px] text-sm",
    row: "h-[38px]",
    after: "pl-[9px]",
  },
};

type ComboboxContextValue = {
  /** Whether the list is open, so it can play its exit. */
  open: boolean;
  /** Whether several values can be picked: the field then shows them as chips. */
  multiple: boolean;
  /** The text typed in the field, so the options can show what matches it. */
  query: string;
  /** How an option is written: in a chip, and to find what matches. */
  toLabel: (item: unknown) => string;
  /** The field says it is disabled: the whole combobox is, its list and its chips too. */
  setFieldDisabled: (disabled: boolean) => void;
};

const ComboboxContext = React.createContext<ComboboxContextValue>({
  open: false,
  multiple: false,
  query: "",
  toLabel: String,
  setFieldDisabled: () => {},
});

/** An option's label: a string as is, an object's `label`, or what `itemToStringLabel` says. */
function labelOf(item: unknown, itemToStringLabel?: (item: never) => string) {
  if (itemToStringLabel) return itemToStringLabel(item as never);
  if (item && typeof item === "object" && "label" in item) return String(item.label);
  return String(item ?? "");
}

export type ComboboxProps<
  Value,
  Multiple extends boolean | undefined = false,
  Item = Value,
> = BaseCombobox.Root.Props<Value, Multiple, Item>;

/**
 * A field to type in, that filters a list of options as you type. The list comes out of the
 * field with Consort's reveal, and a highlight glides from option to option under the pointer
 * or the arrow keys. With `multiple`, the picked options gather in the field as chips.
 *
 * Built on Base UI's Combobox: filtering, focus, keyboard, form submission and dismissal come
 * from there. Pass the options as `items`: it filters them, and `ComboboxList` renders them.
 * The first match is highlighted as you type, so Enter picks it.
 */
export function Combobox<Value, Multiple extends boolean | undefined = false, Item = Value>({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  onInputValueChange,
  autoHighlight = true,
  ...props
}: ComboboxProps<Value, Multiple, Item>) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen);
  const open = openProp ?? uncontrolled;
  const setOpen = React.useCallback(
    (next: boolean, details: BaseCombobox.Root.OpenChangeEventDetails) => {
      if (openProp === undefined) setUncontrolled(next);
      // The list that comes and goes as you type stays quiet: only a press opens it aloud.
      if (!details.reason.startsWith("input-")) playSound(next ? "open" : "close");
      onOpenChange?.(next, details);
    },
    [openProp, onOpenChange],
  );
  // The typed text, mirrored without taking control of it.
  const [typed, setTyped] = React.useState(String(props.defaultInputValue ?? ""));
  const query = props.inputValue != null ? String(props.inputValue) : typed;
  const onTyped = React.useCallback(
    (text: string, details: BaseCombobox.Root.ChangeEventDetails) => {
      setTyped(text);
      onInputValueChange?.(text, details);
    },
    [onInputValueChange],
  );

  // `disabled` on the field disables everything, as it would on the root: no list, no removing.
  const [fieldDisabled, setFieldDisabled] = React.useState(false);

  const multiple = Boolean(props.multiple);
  const { itemToStringLabel } = props;
  const context = React.useMemo(
    () => ({
      open,
      multiple,
      query,
      toLabel: (item: unknown) => labelOf(item, itemToStringLabel as never),
      setFieldDisabled,
    }),
    [open, multiple, query, itemToStringLabel],
  );

  return (
    <ComboboxContext.Provider value={context}>
      <BaseCombobox.Root
        open={open}
        onOpenChange={setOpen}
        onInputValueChange={onTyped}
        autoHighlight={autoHighlight}
        {...props}
        disabled={props.disabled || fieldDisabled}
      />
    </ComboboxContext.Provider>
  );
}

export interface ComboboxInputProps extends Omit<
  BaseCombobox.Input.Props,
  "className" | "size" | "render"
> {
  /** Classes for the field around the input: its width, its margins. */
  className?: string;
  /** `sm` for toolbars and dense UI, `md` everywhere else, the height of a Button of that size. */
  size?: Size;
  /** An icon before the text: a search glass, a globe. */
  iconStart?: React.ReactNode;
  /**
   * With several values: `false` keeps the field on one line, and its chips scroll sideways
   * under it instead of wrapping onto new rows.
   */
  wrap?: boolean;
}

/** How far the chips fade out at an edge they run past, in px. */
const FADE = 16;
/** The row of chips' fade: each edge over `FADE`, or not at all, as the scroll leaves it. */
const CHIPS_MASK = scrollFadeMask("x", "var(--fade-start)", "var(--fade-end)");

/**
 * The chips on one line: they scroll sideways, a mouse wheel scrolls them too, and an edge fades
 * out while there are chips past it.
 */
function useChipScroller(enabled: boolean) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [edges, setEdges] = React.useState({ start: false, end: false });

  const update = React.useCallback(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    const start = el.scrollLeft > 1;
    const end = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
    setEdges((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
  }, [enabled]);

  React.useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    update();
    const resize = new ResizeObserver(update);
    resize.observe(el);
    // A mouse wheel turns vertically: past the chips, it scrolls the page as usual.
    const wheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      const max = el.scrollWidth - el.clientWidth;
      if (max <= 0) return;
      const next = Math.min(max, Math.max(0, el.scrollLeft + event.deltaY));
      if (next === el.scrollLeft) return;
      event.preventDefault();
      el.scrollLeft = next;
    };
    el.addEventListener("scroll", update, { passive: true });
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      resize.disconnect();
      el.removeEventListener("scroll", update);
      el.removeEventListener("wheel", wheel);
    };
  }, [enabled, update]);

  /** Brings the text, at the end of the line, into view. */
  const toEnd = React.useCallback(
    (behavior: ScrollBehavior = "smooth") => {
      const el = ref.current;
      if (!el || !enabled) return;
      // Reduced motion: the line jumps to the text.
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollTo({ left: el.scrollWidth, behavior: calm ? "auto" : behavior });
      update();
    },
    [enabled, update],
  );

  return { ref, edges, update, toEnd };
}

/** Follows the chips as they come and go: a new one scrolls the line to the text. */
function ChipsWatcher({
  count,
  onAdd,
  onChange,
}: {
  count: number;
  onAdd: () => void;
  onChange: () => void;
}) {
  const previous = React.useRef(count);
  React.useLayoutEffect(() => {
    if (count > previous.current) onAdd();
    previous.current = count;
    onChange();
    // Once the chips have glided into place, the edges are measured again.
    const settle = setTimeout(onChange, 400);
    return () => clearTimeout(settle);
  }, [count, onAdd, onChange]);
  return null;
}

/** A chip arrives on a light spring, and the others glide aside for it, or into its place. */
const CHIP_POP: Transition = { type: "spring", bounce: 0.25, duration: 0.35 };
const CHIP_GLIDE: Transition = { type: "spring", bounce: 0.1, duration: 0.3 };

/** A picked option, in a field with several values: its label and a cross that removes it. */
function ComboboxChip({ label, size }: { label: string; size: Size }) {
  const reduceMotion = useReducedMotion() ?? false;
  const ref = React.useRef<HTMLDivElement>(null);
  const present = useIsPresent();
  const held = React.useRef(false);
  // Removed with the keyboard, the focus moves to the chip at the same place, which is still this
  // one while it leaves: it goes on to the chip after it, or to the text. Motion makes a leaving
  // chip `inert`, which drops the focus on the page, so the chip remembers that it held it.
  React.useEffect(() => {
    const chip = ref.current;
    if (present || !chip) return;
    const frame = requestAnimationFrame(() => {
      const active = document.activeElement;
      if (!chip.contains(active) && !(held.current && active === document.body)) return;
      let next = chip.nextElementSibling;
      while (next?.hasAttribute("data-leaving")) next = next.nextElementSibling;
      (next as HTMLElement | null)?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [present]);
  return (
    <BaseCombobox.Chip
      ref={ref}
      data-slot="combobox-chip"
      data-leaving={present ? undefined : ""}
      onFocus={() => {
        held.current = true;
      }}
      onBlur={(event) => {
        if (present || event.relatedTarget) held.current = false;
      }}
      render={
        <Chip
          size={size}
          render={
            <motion.div
              layout={reduceMotion ? false : "position"}
              initial={
                reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6, filter: "blur(2px)" }
              }
              animate={{
                opacity: 1,
                scale: 1,
                filter: "blur(0px)",
                transitionEnd: { filter: "none" },
              }}
              exit={
                reduceMotion
                  ? { opacity: 0, transition: CALM }
                  : { opacity: 0, scale: 0.6, filter: "blur(2px)", transition: REVEAL.exit }
              }
              transition={reduceMotion ? CALM : { default: CHIP_POP, layout: CHIP_GLIDE }}
            />
          }
        />
      }
    >
      <span>{label}</span>
      <BaseCombobox.ChipRemove render={<ChipRemove label={`Remove ${label}`} />} />
    </BaseCombobox.Chip>
  );
}

/**
 * The field: a stroke on the page, like the Input, with a cross that clears the choice once
 * there is one. A press anywhere on it opens the list, which lines up with it. With one value,
 * a chevron says it holds a list, as on the Select. With several, there is none: the picked ones
 * sit before the text as chips, typing filters the list, and the field grows a row at a time, or
 * keeps to one line with `wrap={false}`, its chips scrolling sideways.
 */
export function ComboboxInput({
  className,
  size = "md",
  iconStart,
  disabled,
  placeholder,
  wrap = true,
  onFocus,
  ...props
}: ComboboxInputProps) {
  const { multiple, toLabel, setFieldDisabled } = React.useContext(ComboboxContext);
  React.useLayoutEffect(() => {
    setFieldDisabled(Boolean(disabled));
    return () => setFieldDisabled(false);
  }, [disabled, setFieldDisabled]);
  const oneLine = multiple && !wrap;
  const { ref: chipsRef, edges, update, toEnd } = useChipScroller(oneLine);
  const control = (extra?: string, empty = true) => (
    <BaseCombobox.Input
      data-slot="combobox-control"
      disabled={disabled}
      // With chips in the field, the placeholder steps aside.
      placeholder={empty ? placeholder : undefined}
      onFocus={(event) => {
        // On one line, the text is at the end: bring it into view to type.
        toEnd();
        onFocus?.(event);
      }}
      className={cn(
        "h-full min-w-0 flex-1 bg-transparent outline-none",
        "placeholder:text-consort-fg-muted disabled:cursor-not-allowed",
        extra,
      )}
      {...props}
    />
  );

  return (
    <BaseCombobox.InputGroup
      data-slot="combobox-input"
      className={cn(
        "group/combobox relative isolate flex w-full min-w-0 cursor-text overflow-hidden pr-[3px]",
        "border border-consort-border bg-consort-bg text-consort-fg",
        "transition-[border-color,box-shadow] duration-200 ease-consort-out",
        "hover:border-consort-border-strong/50",
        // Focused: the stroke goes dark and a faint halo hugs it, as on the Input.
        "has-[:focus-visible,input:focus]:border-consort-border-strong",
        "has-[:focus-visible,input:focus]:ring-3 has-[:focus-visible,input:focus]:ring-consort-ring/10",
        "has-[input[aria-invalid=true]]:border-consort-negative",
        "has-[input[aria-invalid=true]:focus]:ring-consort-negative/20",
        "has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-50",
        // Disabled, nothing answers the pointer: no pixels, no chip's cross.
        "has-[input:disabled]:[&_[data-slot=chip-remove]]:pointer-events-none",
        "has-[input:disabled]:[&>[data-slot=pixel-glow]]:hidden",
        // Typing, the pixels step aside; over a button, the button lights its own.
        "has-[input:focus]:[&>[data-slot=pixel-glow]]:opacity-0",
        "has-[button:hover]:[&>[data-slot=pixel-glow]]:opacity-0",
        // Only the field's own icon: a chip's cross and the buttons size theirs.
        "[&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-consort-fg-subtle",
        multiple ? cn("items-start", SIZES[size].chips) : cn("items-center", SIZES[size].field),
        oneLine && (size === "md" ? "h-10" : "h-8"),
        iconStart != null && SIZES[size].start,
        className,
      )}
    >
      <PixelGlow strength={GLOW} />
      {multiple ? (
        <>
          {iconStart != null && (
            <span
              className={cn(
                "flex shrink-0 items-center text-consort-fg-subtle [&>svg]:size-4",
                SIZES[size].row,
              )}
            >
              {sized(iconStart)}
            </span>
          )}
          <BaseCombobox.Chips
            data-slot="combobox-chips"
            ref={chipsRef}
            onFocus={(event) => {
              // A chip reached with ← → comes into view clear of the faded edge.
              if (!oneLine || !event.target.matches("[data-slot=combobox-chip]")) return;
              const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
              event.target.scrollIntoView({
                block: "nearest",
                inline: "nearest",
                behavior: calm ? "auto" : "smooth",
              });
            }}
            // On one line, the chips glide inside a scrolling box: Motion measures them in it.
            render={oneLine ? <motion.div layoutScroll /> : undefined}
            style={
              oneLine
                ? ({
                    "--fade-start": edges.start ? `${FADE}px` : "0px",
                    "--fade-end": edges.end ? `${FADE}px` : "0px",
                    maskImage: CHIPS_MASK,
                  } as React.CSSProperties)
                : undefined
            }
            className={cn(
              // `relative`: a leaving chip is taken out of the row, so the others can close in.
              "relative flex min-w-0 flex-1 items-center gap-1",
              size === "md" ? "py-[7px]" : "py-[5px]",
              oneLine
                ? cn(
                    "flex-nowrap overflow-x-auto overscroll-x-contain scroll-px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
                    // An edge with chips past it fades (`CHIPS_MASK`); a chip in focus stops clear of it.
                  )
                : "flex-wrap",
            )}
          >
            <BaseCombobox.Value>
              {(values: readonly unknown[]) => (
                <>
                  <AnimatePresence initial={false} mode="popLayout">
                    {values.map((value) => (
                      <ComboboxChip key={toLabel(value)} label={toLabel(value)} size={size} />
                    ))}
                  </AnimatePresence>
                  {oneLine && (
                    <ChipsWatcher count={values.length} onAdd={toEnd} onChange={update} />
                  )}
                  {control(
                    cn(
                      oneLine ? "min-w-20" : "min-w-8",
                      size === "md" ? "h-6" : "h-5",
                      iconStart == null && values.length === 0 && SIZES[size].after,
                      values.length > 0 && "pl-1",
                    ),
                    values.length === 0,
                  )}
                </>
              )}
            </BaseCombobox.Value>
          </BaseCombobox.Chips>
        </>
      ) : (
        <>
          {sized(iconStart)}
          {control()}
        </>
      )}
      {/* With chips, the buttons stay level with the first row, 3 px from the stroke. */}
      <div className={cn("flex shrink-0 items-center", multiple && "mt-[3px] self-start")}>
        <Tooltip label="Clear">
          <BaseCombobox.Clear
            render={<FieldButton size={size} />}
            aria-label="Clear"
            data-slot="combobox-clear"
            disabled={disabled}
            className={cn(
              "data-starting-style:scale-75 data-starting-style:opacity-0",
              "data-ending-style:scale-75 data-ending-style:opacity-0",
              "motion-reduce:scale-100",
            )}
          >
            <Close size={16} />
          </BaseCombobox.Clear>
        </Tooltip>
        {multiple ? null : (
          // A sign, not a button, as on the Select: the whole field opens the list.
          <BaseCombobox.Icon
            data-slot="combobox-icon"
            className={cn(
              "grid shrink-0 place-items-center text-consort-fg-subtle",
              // The chevron turns over as the list opens, on the house spring, as on the Select.
              "transition-transform duration-500 ease-consort-spring group-data-popup-open/combobox:rotate-180",
              "motion-reduce:transition-none",
              SIZES[size].button,
            )}
          >
            <ChevronDown size={16} />
          </BaseCombobox.Icon>
        )}
      </div>
    </BaseCombobox.InputGroup>
  );
}

/** An option the highlight can rest on, inside this list. */
const HIGHLIGHTED = '[role="option"][data-highlighted]';

/**
 * One highlight per list, always there, that moves to whichever option Base UI highlights.
 * Shown, it glides from option to option; hidden, it appears in place. As the list filters,
 * it follows its option to its new place.
 */
function Highlight() {
  const ref = React.useRef<HTMLSpanElement>(null);
  const reduceMotion = useReducedMotion() ?? false;
  const y = useMotionValue(0);
  const height = useMotionValue(0);
  const opacity = useMotionValue(0);

  React.useEffect(() => {
    const list = ref.current?.parentElement;
    if (!list) return;
    const update = () => {
      const item = list.querySelector<HTMLElement>(HIGHLIGHTED);
      if (!item) {
        animate(opacity, 0, FADE_OUT);
        return;
      }
      if (!reduceMotion && opacity.get() > 0) {
        animate(y, item.offsetTop, GLIDE);
        animate(height, item.offsetHeight, GLIDE);
      } else {
        y.jump(item.offsetTop);
        height.jump(item.offsetHeight);
      }
      animate(opacity, 1, FADE_IN);
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(list, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["data-highlighted"],
    });
    return () => observer.disconnect();
  }, [reduceMotion, y, height, opacity]);

  return (
    <motion.span
      ref={ref}
      aria-hidden
      data-slot="combobox-highlight"
      style={{ y, height, opacity }}
      className="pointer-events-none absolute inset-x-1 top-0 -z-10 rounded-consort-sm bg-consort-bg-muted"
    />
  );
}

export interface ComboboxContentProps
  extends
    Omit<BaseCombobox.Popup.Props, "className" | "render">,
    Pick<
      BaseCombobox.Positioner.Props,
      "side" | "align" | "sideOffset" | "alignOffset" | "collisionPadding"
    > {
  className?: string;
}

/**
 * The list's panel. It opens below the field, as wide as it, and flips above when there is no
 * room below. It holds a `ComboboxEmpty` and a `ComboboxList`.
 */
export function ComboboxContent({
  side = "bottom",
  align = "start",
  sideOffset = 8,
  alignOffset,
  collisionPadding = 8,
  className,
  children,
  ...props
}: ComboboxContentProps) {
  const { open } = React.useContext(ComboboxContext);
  const reduceMotion = useReducedMotion() ?? false;

  return (
    <AnimatePresence>
      {open ? (
        <BaseCombobox.Portal keepMounted>
          <BaseCombobox.Positioner
            side={side}
            align={align}
            sideOffset={sideOffset}
            alignOffset={alignOffset}
            collisionPadding={collisionPadding}
            className="z-(--consort-z-overlay,50) outline-none"
          >
            <BaseCombobox.Popup
              data-slot="combobox-content"
              render={
                <motion.div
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
                "max-h-[min(var(--available-height),20rem)] w-(--anchor-width) max-w-(--available-width)",
                // The list scrolls inside, in a Scroll Area: the panel keeps its corners and shadow.
                "relative flex flex-col overflow-hidden rounded-consort-md bg-consort-bg-raised text-sm text-consort-fg outline-none",
                "shadow-[0_0_0_1px_var(--consort-border),var(--consort-shadow-md)]",
                ANCHORED_REVEAL,
                className,
              )}
              {...props}
            >
              <ScrollArea focusable={false} className="rounded-[inherit]">
                {/* `isolate`: the highlight sits under every option's text, even while it glides past them. */}
                <div className={cn("relative isolate p-1")}>
                  <Highlight />
                  {children}
                </div>
              </ScrollArea>
            </BaseCombobox.Popup>
          </BaseCombobox.Positioner>
        </BaseCombobox.Portal>
      ) : null}
    </AnimatePresence>
  );
}

export type ComboboxListProps = BaseCombobox.List.Props;

/**
 * The options. Pass a function as its child: it is called with each option left after
 * filtering. For groups, it is called with each group; render a `ComboboxCollection` inside.
 */
export function ComboboxList(props: ComboboxListProps) {
  return <BaseCombobox.List data-slot="combobox-list" {...props} />;
}

export type ComboboxCollectionProps = BaseCombobox.Collection.Props;

/** The options of a group, left after filtering. It takes the same function as `ComboboxList`. */
export function ComboboxCollection(props: ComboboxCollectionProps) {
  return <BaseCombobox.Collection {...props} />;
}

export interface ComboboxEmptyProps extends Omit<BaseCombobox.Empty.Props, "className"> {
  className?: string;
}

/**
 * What the list says when nothing matches. It is always there, so screen readers hear it the
 * moment it shows, and holds no space until then.
 */
export function ComboboxEmpty({ className, ...props }: ComboboxEmptyProps) {
  return (
    <BaseCombobox.Empty
      data-slot="combobox-empty"
      className={cn(
        "text-center text-sm text-consort-fg-muted [&:not(:empty)]:px-2 [&:not(:empty)]:py-6",
        className,
      )}
      {...props}
    />
  );
}

export interface ComboboxStatusProps extends Omit<BaseCombobox.Status.Props, "className"> {
  className?: string;
}

/**
 * A line about the list, such as "Searching…" while options load. Like `ComboboxEmpty`, it is
 * always there, so screen readers hear it change, and holds no space while it says nothing.
 */
export function ComboboxStatus({ className, ...props }: ComboboxStatusProps) {
  return (
    <BaseCombobox.Status
      data-slot="combobox-status"
      className={cn(
        "flex items-center gap-2 text-sm text-consort-fg-muted [&:not(:empty)]:px-2 [&:not(:empty)]:py-2",
        className,
      )}
      {...props}
    />
  );
}

/** A letter's base form: lowercase, without its accent, as the filter compares them. */
function fold(letter: string) {
  return letter.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

/**
 * An option's label with what matches the typed text in the full ink and a heavier weight,
 * and the rest a step quieter. Matched as the filter does, ignoring case and accents. A label the text matches
 * whole, such as the chosen option written back in the field, stays as it is.
 */
function Match({ text, query }: { text: string; query: string }) {
  const letters = Array.from(text);
  const folded = letters.map(fold);
  const needle = Array.from(query.trim()).map(fold).join("");
  if (!needle) return text;
  // Where each letter starts in the folded label, to map a match back onto the letters.
  const starts: number[] = [];
  let length = 0;
  for (const part of folded) {
    starts.push(length);
    length += part.length;
  }
  const at = folded.join("").indexOf(needle);
  if (at < 0 || needle.length === length) return text;
  const from = starts.findIndex((start, index) => start + folded[index].length > at);
  let to = from;
  while (to < letters.length && starts[to] < at + needle.length) to++;
  // One span, so the option's gap doesn't split the word.
  return (
    <span className="truncate">
      <span className="text-consort-fg-muted">{letters.slice(0, from).join("")}</span>
      <span className="font-medium">{letters.slice(from, to).join("")}</span>
      <span className="text-consort-fg-muted">{letters.slice(to).join("")}</span>
    </span>
  );
}

export interface ComboboxItemProps
  extends Omit<BaseCombobox.Item.Props, "className" | "render">, ListItemSlots {
  className?: string;
}

/**
 * An option. A click or Enter picks it; the chosen one is set in the stronger weight, with a
 * check at its end. When its label is plain text, what matches the typed text stands out: pass
 * an icon with `icon`, not in the label, to keep it so.
 */
export function ComboboxItem({
  className,
  icon,
  iconEnd,
  shortcut,
  description,
  children,
  ...props
}: ComboboxItemProps) {
  const { query } = React.useContext(ComboboxContext);
  return (
    <BaseCombobox.Item data-slot="combobox-item" className={cn(LIST_ITEM, className)} {...props}>
      <ListItemContent
        icon={icon}
        iconEnd={iconEnd}
        shortcut={shortcut}
        description={description}
        glow={GLOW}
        end={
          <BaseCombobox.ItemIndicator className="flex shrink-0 pl-2 [&_svg]:text-consort-fg">
            <Check size={16} />
          </BaseCombobox.ItemIndicator>
        }
      >
        {typeof children === "string" ? <Match text={children} query={query} /> : children}
      </ListItemContent>
    </BaseCombobox.Item>
  );
}

export type ComboboxGroupProps = BaseCombobox.Group.Props;

/** Groups related options, under a label. */
export function ComboboxGroup(props: ComboboxGroupProps) {
  return <BaseCombobox.Group data-slot="combobox-group" {...props} />;
}

export interface ComboboxLabelProps extends Omit<BaseCombobox.GroupLabel.Props, "className"> {
  className?: string;
}

/** The name of a group. It goes inside a `ComboboxGroup`. */
export function ComboboxLabel({ className, ...props }: ComboboxLabelProps) {
  return (
    <BaseCombobox.GroupLabel
      data-slot="combobox-label"
      className={cn(
        "px-2 pt-2 pb-1 font-consort-accent text-xs text-consort-fg-subtle select-none",
        className,
      )}
      {...props}
    />
  );
}

export interface ComboboxSeparatorProps extends Omit<BaseCombobox.Separator.Props, "className"> {
  className?: string;
}

/** A line between groups. */
export function ComboboxSeparator({ className, ...props }: ComboboxSeparatorProps) {
  return (
    <BaseCombobox.Separator
      data-slot="combobox-separator"
      className={cn("-mx-1 my-1 h-px bg-consort-border", className)}
      {...props}
    />
  );
}
