"use client";

import * as React from "react";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { AnimatePresence, motion, useReducedMotion, type Transition } from "motion/react";
import { cn } from "@/lib/utils";
import { playSound } from "@/registry/consort/lib/sounds";
import { ANCHORED_REVEAL, REVEAL, anchoredReveal } from "@/registry/consort/lib/motion-presets";

/** Reduced motion: the popover only fades. */
const CALM: Transition = { duration: 0.15 };

/** Whether the popover is open, so its content can play its exit. */
const OpenContext = React.createContext(false);

/** The popover's trigger, so the panel can line up with it. */
const TriggerContext = React.createContext<React.RefObject<HTMLElement | null> | null>(null);

/**
 * The trigger's box as laid out, leaving out any scale on it. A pressed button sinks a little
 * before it springs back: lined up with its scaled box, the popover would open off by a pixel or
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

/** Hands an element to a ref, whichever kind it is. */
function setRefValue<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value);
  else if (ref) ref.current = value;
}

export type PopoverProps = BasePopover.Root.Props;

/**
 * A panel anchored to a button, for content that belongs next to it: a short form, details,
 * a few settings. It comes out of its trigger with Consort's reveal.
 *
 * Built on Base UI's Popover: focus, dismissal and positioning come from there.
 */
export function Popover({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  ...props
}: PopoverProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen);
  const open = openProp ?? uncontrolled;
  const setOpen = React.useCallback(
    (next: boolean, details: BasePopover.Root.ChangeEventDetails) => {
      if (openProp === undefined) setUncontrolled(next);
      // A panel opened by a hover, like a submenu, comes in quietly.
      if (details.reason !== "trigger-hover") playSound(next ? "open" : "close");
      onOpenChange?.(next, details);
    },
    [openProp, onOpenChange],
  );
  const triggerRef = React.useRef<HTMLElement>(null);
  return (
    <TriggerContext.Provider value={triggerRef}>
      <OpenContext.Provider value={open}>
        <BasePopover.Root open={open} onOpenChange={setOpen} {...props} />
      </OpenContext.Provider>
    </TriggerContext.Provider>
  );
}

export type PopoverTriggerProps = BasePopover.Trigger.Props;

/**
 * The button that opens the popover. Unstyled: pass your own with `render`. With
 * `openOnHover`, it also opens under the pointer, after `delay` ms.
 */
export function PopoverTrigger({ ref, ...props }: PopoverTriggerProps) {
  const triggerRef = React.useContext(TriggerContext);
  const setRef = React.useCallback(
    (element: HTMLButtonElement | null) => {
      setRefValue(triggerRef, element);
      setRefValue(ref, element);
    },
    [triggerRef, ref],
  );
  return <BasePopover.Trigger data-slot="popover-trigger" ref={setRef} {...props} />;
}

type PositionProps = Pick<
  BasePopover.Positioner.Props,
  "side" | "align" | "sideOffset" | "alignOffset" | "collisionPadding" | "collisionAvoidance"
>;

export interface PopoverContentProps
  extends Omit<BasePopover.Popup.Props, "className" | "render">, PositionProps {
  className?: string;
  /**
   * Another element to line the panel up with than its trigger: the whole field around a small
   * button, as in the Date Picker.
   */
  anchor?: React.RefObject<HTMLElement | null>;
}

/**
 * The popover's panel. It opens below the trigger, centred on it, and flips when it must.
 * It is 288 px wide: give it another width with `className`.
 */
export function PopoverContent({
  side = "bottom",
  align = "center",
  sideOffset = 8,
  alignOffset,
  collisionPadding = 8,
  collisionAvoidance,
  className,
  anchor: anchorProp,
  children,
  ...props
}: PopoverContentProps) {
  const open = React.useContext(OpenContext);
  const triggerRef = React.useContext(TriggerContext);
  const reduceMotion = useReducedMotion() ?? false;
  // Lined up with the trigger's laid-out box, not its scaled one, so the popover holds still.
  const anchor = React.useMemo(
    () =>
      triggerRef && {
        getBoundingClientRect: () => layoutBox((anchorProp ?? triggerRef).current),
        get contextElement() {
          return (anchorProp ?? triggerRef).current ?? undefined;
        },
      },
    [triggerRef, anchorProp],
  );

  return (
    <AnimatePresence>
      {open ? (
        <BasePopover.Portal keepMounted>
          <BasePopover.Positioner
            side={side}
            align={align}
            sideOffset={sideOffset}
            alignOffset={alignOffset}
            collisionPadding={collisionPadding}
            collisionAvoidance={collisionAvoidance}
            anchor={anchor ?? undefined}
            className="z-(--consort-z-overlay,50) outline-none"
          >
            <BasePopover.Popup
              data-slot="popover-content"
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
                "relative w-72 max-w-(--available-width) rounded-consort-lg bg-consort-bg-raised p-4",
                "text-sm text-consort-fg outline-none",
                "shadow-[0_0_0_1px_var(--consort-border),var(--consort-shadow-md)]",
                ANCHORED_REVEAL,
                className,
              )}
              {...props}
            >
              {children}
            </BasePopover.Popup>
          </BasePopover.Positioner>
        </BasePopover.Portal>
      ) : null}
    </AnimatePresence>
  );
}

export type PopoverTitleProps = BasePopover.Title.Props;

/** The popover's name, in the pixel accent. Assistive tech reads it when the popover opens. */
export function PopoverTitle({ className, ...props }: PopoverTitleProps) {
  return (
    <BasePopover.Title
      data-slot="popover-title"
      className={cn(
        "font-consort-accent text-base leading-6 font-medium text-consort-fg",
        className,
      )}
      {...props}
    />
  );
}

export type PopoverDescriptionProps = BasePopover.Description.Props;

/** A sentence under the title. Assistive tech reads it after the title. */
export function PopoverDescription({ className, ...props }: PopoverDescriptionProps) {
  return (
    <BasePopover.Description
      data-slot="popover-description"
      className={cn("mt-1 text-sm text-pretty text-consort-fg-muted", className)}
      {...props}
    />
  );
}

export type PopoverCloseProps = BasePopover.Close.Props;

/** A button that closes the popover, like Cancel or Done. Unstyled: pass a `Button` with `render`. */
export function PopoverClose(props: PopoverCloseProps) {
  return <BasePopover.Close data-slot="popover-close" {...props} />;
}
