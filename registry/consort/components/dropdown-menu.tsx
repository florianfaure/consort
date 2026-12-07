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
import { REVEAL, reveal } from "@/registry/consort/lib/motion-presets";

/** The highlight gliding from item to item: quick, with barely any bounce. */
const GLIDE: Transition = { type: "spring", bounce: 0.1, duration: 0.3 };
/** The highlight fades in on the first item it reaches, and out once none is highlighted. */
const FADE_IN: Transition = { duration: 0.1, ease: "easeOut" };
const FADE_OUT: Transition = { duration: 0.15, ease: "easeOut" };
/** Reduced motion: the menu fades, the highlight jumps. */
const CALM: Transition = { duration: 0.15 };

/** Whether the nearest menu, or submenu, is open: the panel needs it to play its exit. */
const OpenContext = React.createContext(false);

/** Open state that works controlled or not, as Base UI's own does. */
function useOpen(
  openProp: boolean | undefined,
  defaultOpen: boolean,
  onOpenChange: ((open: boolean, details: Menu.Root.ChangeEventDetails) => void) | undefined,
) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen);
  const open = openProp ?? uncontrolled;
  const setOpen = React.useCallback(
    (next: boolean, details: Menu.Root.ChangeEventDetails) => {
      if (openProp === undefined) setUncontrolled(next);
      onOpenChange?.(next, details);
    },
    [openProp, onOpenChange],
  );
  return [open, setOpen] as const;
}

export type DropdownMenuProps = Menu.Root.Props;

/**
 * A menu of actions that opens from a button. It rises in with Consort's reveal, and a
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
  return (
    <OpenContext.Provider value={open}>
      <Menu.Root open={open} onOpenChange={setOpen} {...props} />
    </OpenContext.Provider>
  );
}

export type DropdownMenuTriggerProps = Menu.Trigger.Props;

/** The button that opens the menu. Unstyled: style it, or pass your own with `render`. */
export function DropdownMenuTrigger(props: DropdownMenuTriggerProps) {
  return <Menu.Trigger data-slot="dropdown-menu-trigger" {...props} />;
}

type PositionProps = Pick<
  Menu.Positioner.Props,
  "side" | "align" | "sideOffset" | "alignOffset" | "collisionPadding"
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
            className="z-50 outline-none"
          >
            <Menu.Popup
              data-slot={slot}
              render={
                <motion.div
                  initial={reduceMotion ? { opacity: 0 } : reveal.hidden}
                  animate={reduceMotion ? { opacity: 1 } : reveal.shown}
                  exit={
                    reduceMotion
                      ? { opacity: 0, transition: CALM }
                      : { ...reveal.gone, transition: REVEAL.exit }
                  }
                  transition={reduceMotion ? CALM : REVEAL.enter}
                />
              }
              className={cn(
                "max-h-(--available-height) max-w-(--available-width) min-w-48 overflow-y-auto overscroll-contain",
                // `isolate`: the highlight sits under every item's text, even while it glides past them.
                "relative isolate rounded-consort-md bg-consort-bg-raised p-1 text-sm text-consort-fg outline-none",
                "shadow-[0_0_0_1px_var(--consort-border),var(--consort-shadow-md)]",
                RING,
                className,
              )}
              {...props}
            >
              <Highlight />
              {children}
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
  return (
    <Panel
      slot="dropdown-menu-content"
      side={side}
      align={align}
      sideOffset={sideOffset}
      {...props}
    />
  );
}

const ITEM = cn(
  "relative flex h-8 cursor-default items-center gap-2 rounded-consort-sm px-2 outline-none select-none",
  "data-disabled:pointer-events-none data-disabled:opacity-50",
  "[&_svg]:size-4 [&_svg]:shrink-0",
);

export interface DropdownMenuItemProps extends Omit<Menu.Item.Props, "className" | "render"> {
  className?: string;
  /** `destructive` for an action that deletes or can't be undone: a red ink and highlight. */
  variant?: "default" | "destructive";
}

/** An action. A click, Enter or Space runs `onClick` and closes the menu. */
export function DropdownMenuItem({
  className,
  variant = "default",
  ...props
}: DropdownMenuItemProps) {
  return (
    <Menu.Item
      data-slot="dropdown-menu-item"
      data-variant={variant}
      className={cn(
        ITEM,
        variant === "destructive" ? "text-consort-fg-negative" : "[&_svg]:text-consort-fg-subtle",
        className,
      )}
      {...props}
    />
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

export interface DropdownMenuCheckboxItemProps extends Omit<
  Menu.CheckboxItem.Props,
  "className" | "render"
> {
  className?: string;
}

/** An option that turns on and off. The menu stays open, so several can change in a row. */
export function DropdownMenuCheckboxItem({
  className,
  children,
  ...props
}: DropdownMenuCheckboxItemProps) {
  return (
    <Menu.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      className={cn(ITEM, className)}
      {...props}
    >
      <span className="flex size-4 shrink-0 items-center justify-center">
        <Menu.CheckboxItemIndicator className={INDICATOR}>
          <Check />
        </Menu.CheckboxItemIndicator>
      </span>
      {children}
    </Menu.CheckboxItem>
  );
}

export type DropdownMenuRadioGroupProps = Menu.RadioGroup.Props;

/** A set of options of which one is chosen. Holds the `value`. */
export function DropdownMenuRadioGroup(props: DropdownMenuRadioGroupProps) {
  return <Menu.RadioGroup data-slot="dropdown-menu-radio-group" {...props} />;
}

export interface DropdownMenuRadioItemProps extends Omit<
  Menu.RadioItem.Props,
  "className" | "render"
> {
  className?: string;
}

/** One option of a radio group. The menu stays open. */
export function DropdownMenuRadioItem({
  className,
  children,
  ...props
}: DropdownMenuRadioItemProps) {
  return (
    <Menu.RadioItem data-slot="dropdown-menu-radio-item" className={cn(ITEM, className)} {...props}>
      <span className="flex size-4 shrink-0 items-center justify-center">
        <Menu.RadioItemIndicator className={INDICATOR}>
          <span className="size-1.5 rounded-full bg-current" />
        </Menu.RadioItemIndicator>
      </span>
      {children}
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
        "px-2 pt-2 pb-1 text-xs font-medium text-consort-fg-subtle select-none",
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

/** A keyboard shortcut, after the item's label, in the pixel accent. It only shows the keys. */
export function DropdownMenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn(
        "ml-auto pl-4 font-consort-accent text-xs tracking-wide text-consort-fg-subtle",
        className,
      )}
      {...props}
    />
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

export interface DropdownMenuSubTriggerProps extends Omit<
  Menu.SubmenuTrigger.Props,
  "className" | "render"
> {
  className?: string;
}

/** The item that opens a submenu, on hover, a click, Enter or the arrow towards it. */
export function DropdownMenuSubTrigger({
  className,
  children,
  ...props
}: DropdownMenuSubTriggerProps) {
  return (
    <Menu.SubmenuTrigger
      data-slot="dropdown-menu-sub-trigger"
      className={cn(ITEM, "[&_svg]:text-consort-fg-subtle", className)}
      {...props}
    >
      {children}
      <ChevronRight className="ml-auto" />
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
