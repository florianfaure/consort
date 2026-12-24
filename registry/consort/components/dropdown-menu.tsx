"use client";

import * as React from "react";
import { Menu } from "@base-ui/react/menu";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  type Transition,
} from "motion/react";
import { Check, ChevronRight } from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { playSound } from "@/registry/consort/lib/sounds";
import { ScrollArea } from "@/registry/consort/components/scroll-area";
import { ANCHORED_REVEAL, REVEAL, anchoredReveal } from "@/registry/consort/lib/motion-presets";
import { Kbd, shortcutKeys } from "@/registry/consort/ui/kbd";
import { LIST_ITEM, ListItemContent, type ListItemSlots } from "@/registry/consort/ui/list-item";

/** The highlight gliding from item to item: quick, with barely any bounce. */
const GLIDE: Transition = { type: "spring", bounce: 0.1, duration: 0.3 };
/** The highlight fades in on the first item it reaches, and out once none is highlighted. */
const FADE_IN: Transition = { duration: 0.1, ease: "easeOut" };
const FADE_OUT: Transition = { duration: 0.15, ease: "easeOut" };
/** Reduced motion: the menu fades, the highlight jumps. */
const CALM: Transition = { duration: 0.15 };

/** How brightly the pixels light up under the pointer, on an item and on a destructive one. */
const GLOW = 0.11;
const GLOW_DESTRUCTIVE = 0.16;

/** Whether the nearest menu, or submenu, is open: the panel needs it to play its exit. */
const OpenContext = React.createContext(false);

/** The menu's trigger, so the panel can line up with it. */
const TriggerContext = React.createContext<React.RefObject<HTMLElement | null> | null>(null);

/**
 * The trigger's box as laid out, leaving out any scale on it. A pressed button sinks a little
 * before it springs back: lined up with its scaled box, the menu would open off by a pixel or
 * two and slide back as the button grows.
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

/** Open state that works controlled or not, as Base UI's own does. */
function useOpen<Details = Menu.Root.ChangeEventDetails>(
  openProp: boolean | undefined,
  defaultOpen: boolean,
  onOpenChange: ((open: boolean, details: Details) => void) | undefined,
) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen);
  const open = openProp ?? uncontrolled;
  const setOpen = React.useCallback(
    (next: boolean, details: Details) => {
      if (openProp === undefined) setUncontrolled(next);
      // A panel opened by a hover, like a submenu, comes in quietly.
      if ((details as { reason?: string }).reason !== "trigger-hover")
        playSound(next ? "open" : "close");
      onOpenChange?.(next, details);
    },
    [openProp, onOpenChange],
  );
  return [open, setOpen] as const;
}

export type DropdownMenuProps = Menu.Root.Props;

/**
 * A menu of actions that opens from a button. It comes out of its trigger with Consort's reveal, and a
 * highlight glides from item to item under the pointer or the arrow keys.
 *
 * Built on Base UI's Menu: focus, typeahead, submenus, dismissal and positioning come from there.
 */
export function DropdownMenu({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  ...props
}: DropdownMenuProps) {
  const [open, setOpen] = useOpen(openProp, defaultOpen, onOpenChange);
  const triggerRef = React.useRef<HTMLElement>(null);
  return (
    <TriggerContext.Provider value={triggerRef}>
      <OpenContext.Provider value={open}>
        <Menu.Root open={open} onOpenChange={setOpen} {...props} />
      </OpenContext.Provider>
    </TriggerContext.Provider>
  );
}

export type DropdownMenuTriggerProps = Menu.Trigger.Props;

/** The button that opens the menu. Unstyled: style it, or pass your own with `render`. */
export function DropdownMenuTrigger({ ref, ...props }: DropdownMenuTriggerProps) {
  const triggerRef = React.useContext(TriggerContext);
  const setRef = React.useCallback(
    (element: HTMLButtonElement | null) => {
      setRefValue(triggerRef, element);
      setRefValue(ref, element);
    },
    [triggerRef, ref],
  );
  return <Menu.Trigger data-slot="dropdown-menu-trigger" ref={setRef} {...props} />;
}

/** Hands an element to a ref, whichever kind it is. */
function setRefValue<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value);
  else if (ref) ref.current = value;
}

type PositionProps = Pick<
  Menu.Positioner.Props,
  "side" | "align" | "sideOffset" | "alignOffset" | "collisionPadding" | "anchor"
>;

export interface DropdownMenuContentProps
  extends Omit<Menu.Popup.Props, "className" | "render">, PositionProps {
  className?: string;
}

/** An item the highlight can rest on, inside this panel only: submenus are portalled out. */
const HIGHLIGHTED = '[role^="menuitem"][data-highlighted]';
/** A submenu trigger keeps the highlight while its submenu is open and the pointer is in it. */
const SUBMENU_OPEN = '[role^="menuitem"][data-popup-open]';

/** Moved with the arrow keys, the highlight carries a ring. */
const RING = cn(
  "[&:has([role^=menuitem]:focus-visible)>[data-slot=dropdown-menu-highlight]]:outline-2",
  "[&:has([role^=menuitem]:focus-visible)>[data-slot=dropdown-menu-highlight]]:-outline-offset-2",
  "[&:has([role^=menuitem]:focus-visible)>[data-slot=dropdown-menu-highlight]]:outline-consort-ring",
);

/**
 * One highlight per panel, always there, that moves to whichever item Base UI highlights.
 * Shown, it glides from item to item; hidden, it appears in place. A gap between two items
 * (a submenu closing, the pointer crossing a separator) is shorter than its fade, so it glides
 * across.
 */
function Highlight() {
  const ref = React.useRef<HTMLSpanElement>(null);
  const reduceMotion = useReducedMotion() ?? false;
  const y = useMotionValue(0);
  const height = useMotionValue(0);
  const opacity = useMotionValue(0);
  const [destructive, setDestructive] = React.useState(false);

  React.useEffect(() => {
    const panel = ref.current?.parentElement;
    if (!panel) return;
    const update = () => {
      const item =
        panel.querySelector<HTMLElement>(HIGHLIGHTED) ??
        panel.querySelector<HTMLElement>(SUBMENU_OPEN);
      if (!item) {
        animate(opacity, 0, FADE_OUT);
        return;
      }
      setDestructive(item.dataset.variant === "destructive");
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
    observer.observe(panel, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["data-highlighted", "data-popup-open"],
    });
    return () => observer.disconnect();
  }, [reduceMotion, y, height, opacity]);

  return (
    <motion.span
      ref={ref}
      aria-hidden
      data-slot="dropdown-menu-highlight"
      style={{ y, height, opacity }}
      className={cn(
        "pointer-events-none absolute inset-x-1 top-0 -z-10 rounded-consort-sm",
        "transition-colors duration-200 ease-consort-out",
        destructive ? "bg-consort-negative/12" : "bg-consort-bg-muted",
      )}
    />
  );
}

/** The panel, shared by the menu and its submenus. */
function Panel({
  side,
  align,
  sideOffset,
  alignOffset,
  collisionPadding = 8,
  anchor,
  className,
  children,
  slot,
  ...props
}: DropdownMenuContentProps & { slot: string }) {
  const open = React.useContext(OpenContext);
  const reduceMotion = useReducedMotion() ?? false;

  return (
    <AnimatePresence>
      {open ? (
        <Menu.Portal keepMounted>
          <Menu.Positioner
            side={side}
            align={align}
            sideOffset={sideOffset}
            alignOffset={alignOffset}
            collisionPadding={collisionPadding}
            anchor={anchor}
            className="z-(--consort-z-overlay,50) outline-none"
          >
            <Menu.Popup
              data-slot={slot}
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
                "max-h-(--available-height) max-w-(--available-width) min-w-48",
                // The list scrolls inside, in a Scroll Area: the panel keeps its corners and shadow.
                "relative flex flex-col overflow-hidden rounded-consort-md bg-consort-bg-raised text-sm text-consort-fg outline-none",
                "shadow-[0_0_0_1px_var(--consort-border),var(--consort-shadow-md)]",
                ANCHORED_REVEAL,
                className,
              )}
              {...props}
            >
              <ScrollArea focusable={false} className="rounded-[inherit]">
                {/* `isolate`: the highlight sits under every item's text, even while it glides past them. */}
                <div className={cn("relative isolate p-1", RING)}>
                  <Highlight />
                  {children}
                </div>
              </ScrollArea>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      ) : null}
    </AnimatePresence>
  );
}

/** The menu's panel. It opens below the trigger, aligned to its start, and flips when it must. */
export function DropdownMenuContent({
  side = "bottom",
  align = "start",
  sideOffset = 8,
  ...props
}: DropdownMenuContentProps) {
  const triggerRef = React.useContext(TriggerContext);
  // Lined up with the trigger's laid-out box, not its scaled one, so the menu holds still.
  const anchor = React.useMemo(
    () =>
      triggerRef && {
        getBoundingClientRect: () => layoutBox(triggerRef.current),
        get contextElement() {
          return triggerRef.current ?? undefined;
        },
      },
    [triggerRef],
  );
  return (
    <Panel
      slot="dropdown-menu-content"
      side={side}
      align={align}
      sideOffset={sideOffset}
      anchor={anchor ?? undefined}
      {...props}
    />
  );
}

export interface DropdownMenuItemProps
  extends Omit<Menu.Item.Props, "className" | "render">, ListItemSlots {
  className?: string;
  /** `destructive` for an action that deletes or can't be undone: a red ink and highlight. */
  variant?: "default" | "destructive";
}

/**
 * An action. A click, Enter or Space runs `onClick` and closes the menu. It takes an `icon`
 * before its label, an `iconEnd`, a `shortcut` and a `description`.
 */
export function DropdownMenuItem({
  className,
  variant = "default",
  icon,
  iconEnd,
  shortcut,
  description,
  children,
  ...props
}: DropdownMenuItemProps) {
  const destructive = variant === "destructive";
  return (
    <Menu.Item
      data-slot="dropdown-menu-item"
      data-variant={variant}
      className={cn(
        LIST_ITEM,
        destructive && "text-consort-fg-negative [&_svg]:text-consort-fg-negative",
        className,
      )}
      {...props}
    >
      <ListItemContent
        icon={icon}
        iconEnd={iconEnd}
        shortcut={shortcut}
        description={description}
        glow={destructive ? GLOW_DESTRUCTIVE : GLOW}
      >
        {children}
      </ListItemContent>
    </Menu.Item>
  );
}

export interface DropdownMenuLinkItemProps
  extends Omit<Menu.LinkItem.Props, "className">, ListItemSlots {
  className?: string;
}

/**
 * A link: it looks like an item and goes to `href` on a click or Enter, opening in a new tab with
 * a modified click like any link. Pass your router's link with `render`.
 */
export function DropdownMenuLinkItem({
  className,
  icon,
  iconEnd,
  shortcut,
  description,
  children,
  ...props
}: DropdownMenuLinkItemProps) {
  return (
    <Menu.LinkItem
      data-slot="dropdown-menu-link-item"
      className={cn(LIST_ITEM, "cursor-consort-pointer", className)}
      {...props}
    >
      <ListItemContent
        icon={icon}
        iconEnd={iconEnd}
        shortcut={shortcut}
        description={description}
        glow={GLOW}
      >
        {children}
      </ListItemContent>
    </Menu.LinkItem>
  );
}

/** The box an indicator sits in, the width of an icon, so labels line up. */
const INDICATOR = cn(
  "flex size-4 shrink-0 items-center justify-center",
  "transition-[opacity,scale] duration-150 ease-consort-out",
  "data-starting-style:scale-50 data-starting-style:opacity-0",
  "data-ending-style:scale-50 data-ending-style:opacity-0",
  "motion-reduce:transition-none",
);

export interface DropdownMenuCheckboxItemProps
  extends Omit<Menu.CheckboxItem.Props, "className" | "render">, Omit<ListItemSlots, "icon"> {
  className?: string;
}

/**
 * An option that turns on and off. The menu stays open, so several can change in a row. A check
 * stands before it, in the icon's place, and its label is set in the stronger weight while on.
 */
export function DropdownMenuCheckboxItem({
  className,
  iconEnd,
  shortcut,
  description,
  children,
  ...props
}: DropdownMenuCheckboxItemProps) {
  return (
    <Menu.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      className={cn(LIST_ITEM, className)}
      {...props}
    >
      <ListItemContent
        icon={
          <span className="flex size-4 shrink-0 items-center justify-center">
            <Menu.CheckboxItemIndicator className={INDICATOR}>
              <Check size={16} className="text-consort-fg!" />
            </Menu.CheckboxItemIndicator>
          </span>
        }
        iconEnd={iconEnd}
        shortcut={shortcut}
        description={description}
        glow={GLOW}
      >
        {children}
      </ListItemContent>
    </Menu.CheckboxItem>
  );
}

export type DropdownMenuRadioGroupProps = Menu.RadioGroup.Props;

/** A set of options of which one is chosen. Holds the `value`. */
export function DropdownMenuRadioGroup(props: DropdownMenuRadioGroupProps) {
  return <Menu.RadioGroup data-slot="dropdown-menu-radio-group" {...props} />;
}

export interface DropdownMenuRadioItemProps
  extends Omit<Menu.RadioItem.Props, "className" | "render">, ListItemSlots {
  className?: string;
}

/**
 * One option of a radio group. The chosen one is set in the stronger weight, with no mark
 * beside it. The menu stays open.
 */
export function DropdownMenuRadioItem({
  className,
  icon,
  iconEnd,
  shortcut,
  description,
  children,
  ...props
}: DropdownMenuRadioItemProps) {
  return (
    <Menu.RadioItem
      data-slot="dropdown-menu-radio-item"
      className={cn(LIST_ITEM, className)}
      {...props}
    >
      <ListItemContent
        icon={icon}
        iconEnd={iconEnd}
        shortcut={shortcut}
        description={description}
        glow={GLOW}
      >
        {children}
      </ListItemContent>
    </Menu.RadioItem>
  );
}

export type DropdownMenuGroupProps = Menu.Group.Props;

/** Groups related items, under a label. */
export function DropdownMenuGroup(props: DropdownMenuGroupProps) {
  return <Menu.Group data-slot="dropdown-menu-group" {...props} />;
}

export interface DropdownMenuLabelProps extends Omit<Menu.GroupLabel.Props, "className"> {
  className?: string;
}

/** The name of a group. It goes inside a `DropdownMenuGroup` or `DropdownMenuRadioGroup`. */
export function DropdownMenuLabel({ className, ...props }: DropdownMenuLabelProps) {
  return (
    <Menu.GroupLabel
      data-slot="dropdown-menu-label"
      className={cn(
        "px-2 pt-2 pb-1 font-consort-accent text-xs text-consort-fg-subtle select-none",
        className,
      )}
      {...props}
    />
  );
}

export interface DropdownMenuSeparatorProps extends Omit<Menu.Separator.Props, "className"> {
  className?: string;
}

/** A line between groups. */
export function DropdownMenuSeparator({ className, ...props }: DropdownMenuSeparatorProps) {
  return (
    <Menu.Separator
      data-slot="dropdown-menu-separator"
      className={cn("-mx-1 my-1 h-px bg-consort-border", className)}
      {...props}
    />
  );
}

/**
 * A keyboard shortcut, after the item's label, written as people read it: `⌘⇧P`. Each key is a
 * Kbd. It only shows the keys: the shortcut itself is yours to listen for.
 *
 * @deprecated Pass `shortcut` to the item instead: `<DropdownMenuItem shortcut="⌘C">`.
 */
export function DropdownMenuShortcut({
  className,
  children,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn("ml-auto flex shrink-0 items-center gap-0.5 pl-4", className)}
      {...props}
    >
      {typeof children === "string"
        ? shortcutKeys(children).map((key, index) => (
            // On the highlight, which is the keys' own grey, they take the page's colour.
            <Kbd key={index} className="in-data-highlighted:bg-consort-bg">
              {key}
            </Kbd>
          ))
        : children}
    </span>
  );
}

export type DropdownMenuSubProps = Menu.SubmenuRoot.Props;

/** A submenu: a `DropdownMenuSubTrigger` and its `DropdownMenuSubContent`. */
export function DropdownMenuSub({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  ...props
}: DropdownMenuSubProps) {
  const [open, setOpen] = useOpen(openProp, defaultOpen, onOpenChange);
  return (
    <OpenContext.Provider value={open}>
      <Menu.SubmenuRoot open={open} onOpenChange={setOpen} {...props} />
    </OpenContext.Provider>
  );
}

export interface DropdownMenuSubTriggerProps
  extends
    Omit<Menu.SubmenuTrigger.Props, "className" | "render">,
    Pick<ListItemSlots, "icon" | "description"> {
  className?: string;
}

/** The item that opens a submenu, on hover, a click, Enter or the arrow towards it. */
export function DropdownMenuSubTrigger({
  className,
  icon,
  description,
  children,
  ...props
}: DropdownMenuSubTriggerProps) {
  return (
    <Menu.SubmenuTrigger
      data-slot="dropdown-menu-sub-trigger"
      className={cn(LIST_ITEM, className)}
      {...props}
    >
      <ListItemContent
        icon={icon}
        description={description}
        glow={GLOW}
        end={<ChevronRight size={16} />}
      >
        {children}
      </ListItemContent>
    </Menu.SubmenuTrigger>
  );
}

/** A submenu's panel. It opens beside its trigger, its first item level with it. */
export function DropdownMenuSubContent({
  sideOffset = 4,
  alignOffset = -4,
  ...props
}: DropdownMenuContentProps) {
  return (
    <Panel
      slot="dropdown-menu-sub-content"
      sideOffset={sideOffset}
      alignOffset={alignOffset}
      {...props}
    />
  );
}

/**
 * The pieces the Context Menu shares with this menu: its open state, held for the panel's exit,
 * and the panel itself, with its reveal and its gliding highlight.
 */
export { OpenContext as MenuOpenContext, Panel as MenuPanel, useOpen as useMenuOpen };
