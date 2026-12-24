"use client";

import * as React from "react";
import { Select as BaseSelect } from "@base-ui/react/select";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  type Transition,
} from "motion/react";
import { Check, ChevronDown } from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { playSound } from "@/registry/consort/lib/sounds";
import { ScrollArea } from "@/registry/consort/components/scroll-area";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";
import { LIST_ITEM, ListItemContent, type ListItemSlots } from "@/registry/consort/ui/list-item";
import { ANCHORED_REVEAL, REVEAL, anchoredReveal } from "@/registry/consort/lib/motion-presets";

/** The highlight gliding from option to option: quick, with barely any bounce. */
const GLIDE: Transition = { type: "spring", bounce: 0.1, duration: 0.3 };
/** The highlight fades in on the first option it reaches, and out once none is highlighted. */
const FADE_IN: Transition = { duration: 0.1, ease: "easeOut" };
const FADE_OUT: Transition = { duration: 0.15, ease: "easeOut" };
/** Reduced motion: the list fades, the highlight jumps. */
const CALM: Transition = { duration: 0.15 };
/** How brightly the pixels light up under the pointer, on the trigger and the options. */
const GLOW = 0.11;

/** Each trigger size: the height and radius of a Button of that size, so the two line up. */
const SIZES = {
  sm: "h-8 rounded-consort-md pr-2 pl-3",
  md: "h-10 rounded-consort-lg pr-3 pl-4",
};

type SelectContextValue = {
  open: boolean;
  triggerRef: React.RefObject<HTMLElement | null>;
};

/** Whether the list is open, so it can play its exit, and the trigger it lines up with. */
const SelectContext = React.createContext<SelectContextValue | null>(null);

function useSelect(part: string) {
  const context = React.useContext(SelectContext);
  if (!context) throw new Error(`${part} must be used inside a Select.`);
  return context;
}

/**
 * The trigger's box as laid out, leaving out any scale on it. A pressed trigger sinks a little
 * before it springs back: lined up with its scaled box, the list would open off by a pixel or
 * two and slide back as the trigger grows.
 */
function layoutBox(trigger: HTMLElement | null) {
  if (!trigger) return new DOMRect();
  const rect = trigger.getBoundingClientRect();
  const width = trigger.offsetWidth || rect.width;
  const height = trigger.offsetHeight || rect.height;
  // A scale shrinks the box around its centre, which stays put.
  return new DOMRect(
    rect.x + (rect.width - width) / 2,
    rect.y + (rect.height - height) / 2,
    width,
    height,
  );
}

/** Hands an element to a ref, whichever kind it is. */
function setRefValue<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value);
  else if (ref) ref.current = value;
}

export type SelectProps<
  Value,
  Multiple extends boolean | undefined = false,
> = BaseSelect.Root.Props<Value, Multiple>;

/**
 * Picks one value from a list. The list comes out of its trigger with Consort's reveal, and a
 * highlight glides from option to option under the pointer or the arrow keys.
 *
 * Built on Base UI's Select: focus, typeahead, form submission and dismissal come from there.
 */
export function Select<Value, Multiple extends boolean | undefined = false>({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  ...props
}: SelectProps<Value, Multiple>) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen);
  const open = openProp ?? uncontrolled;
  const setOpen = React.useCallback(
    (next: boolean, details: BaseSelect.Root.ChangeEventDetails) => {
      if (openProp === undefined) setUncontrolled(next);
      playSound(next ? "open" : "close");
      onOpenChange?.(next, details as BaseSelect.Root.OpenChangeEventDetails);
    },
    [openProp, onOpenChange],
  );
  const triggerRef = React.useRef<HTMLElement>(null);
  const context = React.useMemo(() => ({ open, triggerRef }), [open]);

  return (
    <SelectContext.Provider value={context}>
      <BaseSelect.Root open={open} onOpenChange={setOpen} {...props} />
    </SelectContext.Provider>
  );
}

export interface SelectTriggerProps extends Omit<BaseSelect.Trigger.Props, "className"> {
  className?: string;
  /** `sm` for toolbars and dense UI, `md` everywhere else, the height of a Button of that size. */
  size?: "sm" | "md";
}

/**
 * The field that shows the chosen value and opens the list: a stroke on the page, like a text
 * field. Under the pointer the stroke darkens and pixels light up; open, it stays dark.
 */
export function SelectTrigger({
  className,
  size = "md",
  children,
  ref,
  ...props
}: SelectTriggerProps) {
  const { triggerRef } = useSelect("SelectTrigger");
  const setRef = React.useCallback(
    (element: HTMLButtonElement | null) => {
      setRefValue(triggerRef, element);
      setRefValue(ref, element);
    },
    [triggerRef, ref],
  );

  return (
    <BaseSelect.Trigger
      ref={setRef}
      data-slot="select-trigger"
      className={cn(
        "group/select relative isolate inline-flex min-w-40 shrink-0 cursor-consort-pointer items-center justify-between gap-2 overflow-hidden",
        "text-sm whitespace-nowrap text-consort-fg select-none",
        // A field, not a button: a stroke on the page, that darkens under the pointer and when open.
        "border border-consort-border bg-consort-bg",
        "transition-[border-color] duration-150 ease-consort-out",
        "hover:border-consort-border-strong/50 data-popup-open:border-consort-border-strong",
        "outline-2 outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
        "disabled:pointer-events-none disabled:opacity-50",
        "[&_svg]:size-4 [&_svg]:shrink-0",
        SIZES[size],
        className,
      )}
      {...props}
    >
      <PixelGlow strength={GLOW} />
      {children}
      <BaseSelect.Icon
        data-slot="select-icon"
        className={cn(
          "flex text-consort-fg-subtle",
          // The chevron turns over as the list opens, on the house spring.
          "transition-transform duration-500 ease-consort-spring group-data-popup-open/select:rotate-180",
          "motion-reduce:transition-none",
        )}
      >
        <ChevronDown size={16} />
      </BaseSelect.Icon>
    </BaseSelect.Trigger>
  );
}

export interface SelectValueProps extends Omit<BaseSelect.Value.Props, "className"> {
  className?: string;
}

/**
 * The chosen value's label, or the placeholder in a quieter ink. Pass `items` to `Select` so it
 * shows labels, not raw values, before the list has ever opened.
 */
export function SelectValue({ className, ...props }: SelectValueProps) {
  return (
    <BaseSelect.Value
      data-slot="select-value"
      className={cn(
        "flex min-w-0 items-center gap-2 truncate data-placeholder:text-consort-fg-muted",
        "[&_svg]:text-consort-fg-subtle",
        className,
      )}
      {...props}
    />
  );
}

/** An option the highlight can rest on, inside this list. */
const HIGHLIGHTED = '[role="option"][data-highlighted]';

/**
 * One highlight per list, always there, that moves to whichever option Base UI highlights.
 * Shown, it glides from option to option; hidden, it appears in place. A gap between two
 * options (the pointer crossing a separator) is shorter than its fade, so it glides across.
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
      data-slot="select-highlight"
      style={{ y, height, opacity }}
      className="pointer-events-none absolute inset-x-1 top-0 -z-10 rounded-consort-sm bg-consort-bg-muted"
    />
  );
}

/** Moved with the arrow keys, the highlight carries a ring. */
const RING = cn(
  "[&:has([role=option]:focus-visible)>[data-slot=select-highlight]]:outline-2",
  "[&:has([role=option]:focus-visible)>[data-slot=select-highlight]]:-outline-offset-2",
  "[&:has([role=option]:focus-visible)>[data-slot=select-highlight]]:outline-consort-ring",
);

export interface SelectContentProps
  extends
    Omit<BaseSelect.Popup.Props, "className" | "render">,
    Pick<
      BaseSelect.Positioner.Props,
      "side" | "align" | "sideOffset" | "alignOffset" | "collisionPadding"
    > {
  className?: string;
}

/**
 * The list. It opens below the trigger, at least as wide as it and aligned to its start, and
 * flips above when there is no room below.
 */
export function SelectContent({
  side = "bottom",
  align = "start",
  sideOffset = 8,
  alignOffset,
  collisionPadding = 8,
  className,
  children,
  ...props
}: SelectContentProps) {
  const { open, triggerRef } = useSelect("SelectContent");
  const reduceMotion = useReducedMotion() ?? false;
  // Lined up with the trigger's laid-out box, not its scaled one, so the list holds still.
  const anchor = React.useMemo(
    () => ({
      getBoundingClientRect: () => layoutBox(triggerRef.current),
      get contextElement() {
        return triggerRef.current ?? undefined;
      },
    }),
    [triggerRef],
  );

  return (
    <AnimatePresence>
      {open ? (
        <BaseSelect.Portal>
          <BaseSelect.Positioner
            side={side}
            align={align}
            sideOffset={sideOffset}
            alignOffset={alignOffset}
            collisionPadding={collisionPadding}
            anchor={anchor}
            // The list opens under the trigger, the same for a cursor, a finger and the keys.
            alignItemWithTrigger={false}
            className="z-(--consort-z-overlay,50) outline-none"
          >
            <BaseSelect.Popup
              data-slot="select-content"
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
                "max-h-(--available-height) max-w-(--available-width) min-w-(--anchor-width)",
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
                <div className={cn("relative isolate p-1", RING)}>
                  <Highlight />
                  {children}
                </div>
              </ScrollArea>
            </BaseSelect.Popup>
          </BaseSelect.Positioner>
        </BaseSelect.Portal>
      ) : null}
    </AnimatePresence>
  );
}

export interface SelectItemProps
  extends
    Omit<BaseSelect.Item.Props, "className" | "render">,
    Pick<ListItemSlots, "iconEnd" | "description"> {
  className?: string;
}

/**
 * An option. A click, Enter or Space picks it and closes the list; the chosen one is set in the
 * stronger weight, with a check at its end. An icon before its words goes in the label, so the
 * trigger shows it too; `iconEnd` and `description` stay in the list.
 */
export function SelectItem({
  className,
  iconEnd,
  description,
  children,
  ...props
}: SelectItemProps) {
  return (
    <BaseSelect.Item data-slot="select-item" className={cn(LIST_ITEM, className)} {...props}>
      <ListItemContent
        iconEnd={iconEnd}
        description={description}
        glow={GLOW}
        end={
          <BaseSelect.ItemIndicator className="flex shrink-0 pl-2 [&_svg]:text-consort-fg">
            <Check size={16} />
          </BaseSelect.ItemIndicator>
        }
      >
        <BaseSelect.ItemText className="flex min-w-0 items-center gap-2 truncate">
          {children}
        </BaseSelect.ItemText>
      </ListItemContent>
    </BaseSelect.Item>
  );
}

export type SelectGroupProps = BaseSelect.Group.Props;

/** Groups related options, under a label. */
export function SelectGroup(props: SelectGroupProps) {
  return <BaseSelect.Group data-slot="select-group" {...props} />;
}

export interface SelectLabelProps extends Omit<BaseSelect.GroupLabel.Props, "className"> {
  className?: string;
}

/** The name of a group. It goes inside a `SelectGroup`. */
export function SelectLabel({ className, ...props }: SelectLabelProps) {
  return (
    <BaseSelect.GroupLabel
      data-slot="select-label"
      className={cn(
        "px-2 pt-2 pb-1 font-consort-accent text-xs text-consort-fg-subtle select-none",
        className,
      )}
      {...props}
    />
  );
}

export interface SelectSeparatorProps extends Omit<BaseSelect.Separator.Props, "className"> {
  className?: string;
}

/** A line between groups. */
export function SelectSeparator({ className, ...props }: SelectSeparatorProps) {
  return (
    <BaseSelect.Separator
      data-slot="select-separator"
      className={cn("-mx-1 my-1 h-px bg-consort-border", className)}
      {...props}
    />
  );
}
