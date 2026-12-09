"use client";

import * as React from "react";
import { PreviewCard as BasePreviewCard } from "@base-ui/react/preview-card";
import { AnimatePresence, motion, useReducedMotion, type Transition } from "motion/react";
import { cn } from "@/lib/utils";
import { ANCHORED_REVEAL, REVEAL, anchoredReveal } from "@/registry/consort/lib/motion-presets";

/** Reduced motion: the card only fades. */
const CALM: Transition = { duration: 0.15 };

/** How long the pointer or the focus rests on the trigger before the card opens. */
const DELAY = 600;

/** A dotted line of 2 px pixels, 1 px apart, along the bottom of the trigger. */
const DOTS: React.CSSProperties = {
  backgroundImage: "linear-gradient(90deg, currentColor 2px, transparent 2px)",
  backgroundSize: "3px 2px",
  backgroundRepeat: "repeat-x",
};

/** Whether the card is open, so its content can play its exit. */
const OpenContext = React.createContext(false);

export type HoverCardProps = BasePreviewCard.Root.Props;

/**
 * A card that previews what a link leads to, a person, a page, a repository, once the pointer or
 * the focus rests on it. While it waits, pixels fill the link's dotted underline; full, the card
 * comes out of the link with Consort's reveal, and stays open while the pointer is over it.
 *
 * Built on Base UI's Preview Card: the delays, the dismissal and the positioning come from there.
 */
export function HoverCard({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  ...props
}: HoverCardProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen);
  const open = openProp ?? uncontrolled;
  const setOpen = React.useCallback(
    (next: boolean, details: BasePreviewCard.Root.ChangeEventDetails) => {
      if (openProp === undefined) setUncontrolled(next);
      onOpenChange?.(next, details);
    },
    [openProp, onOpenChange],
  );
  return (
    <OpenContext.Provider value={open}>
      <BasePreviewCard.Root open={open} onOpenChange={setOpen} {...props} />
    </OpenContext.Provider>
  );
}

export interface HoverCardTriggerProps extends Omit<
  BasePreviewCard.Trigger.Props,
  "className" | "delay"
> {
  /** How long, in ms, the pointer or the focus rests on the link before the card opens. */
  delay?: number;
  className?: string;
}

/**
 * The link that opens the card: an `<a>`, with an `href` to follow on a click or a tap. A dotted
 * underline marks it; resting on it, pixels fill the underline over `delay`, then the card opens.
 */
export function HoverCardTrigger({
  delay = DELAY,
  className,
  children,
  ...props
}: HoverCardTriggerProps) {
  return (
    <BasePreviewCard.Trigger
      data-slot="hover-card-trigger"
      delay={delay}
      className={cn(
        "group/hover-card relative inline-block cursor-pointer rounded-consort-sm pb-0.5 font-medium text-consort-fg",
        "outline-2 outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
        className,
      )}
      {...props}
    >
      {children}
      {/* The underline at rest, in the stroke's colour. */}
      <span
        aria-hidden
        style={DOTS}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 text-consort-border-strong"
      />
      {/* The pixels that fill it, from the start of the link, while the card waits to open. */}
      <span
        aria-hidden
        data-slot="hover-card-fill"
        style={{ ...DOTS, "--hover-card-delay": `${delay}ms` } as React.CSSProperties}
        className={cn(
          "pointer-events-none absolute inset-x-0 bottom-0 h-0.5 text-consort-fg",
          "[clip-path:inset(0_100%_0_0)] rtl:[clip-path:inset(0_0_0_100%)]",
          "transition-[clip-path] duration-150 ease-consort-out",
          "group-hover/hover-card:[clip-path:inset(0)] group-hover/hover-card:duration-(--hover-card-delay) group-hover/hover-card:ease-linear",
          "group-focus-visible/hover-card:[clip-path:inset(0)] group-focus-visible/hover-card:duration-(--hover-card-delay) group-focus-visible/hover-card:ease-linear",
          "group-data-popup-open/hover-card:[clip-path:inset(0)]",
          "motion-reduce:transition-none",
        )}
      />
    </BasePreviewCard.Trigger>
  );
}

type PositionProps = Pick<
  BasePreviewCard.Positioner.Props,
  "side" | "align" | "sideOffset" | "alignOffset" | "collisionPadding"
>;

export interface HoverCardContentProps
  extends Omit<BasePreviewCard.Popup.Props, "className" | "render">, PositionProps {
  className?: string;
}

/**
 * The card. It opens below the link, centred on it, and flips when it must. It is 288 px wide:
 * give it another width with `className`.
 */
export function HoverCardContent({
  side = "bottom",
  align = "center",
  sideOffset = 8,
  alignOffset,
  collisionPadding = 8,
  className,
  children,
  ...props
}: HoverCardContentProps) {
  const open = React.useContext(OpenContext);
  const reduceMotion = useReducedMotion() ?? false;
  return (
    <AnimatePresence>
      {open ? (
        <BasePreviewCard.Portal keepMounted>
          <BasePreviewCard.Positioner
            side={side}
            align={align}
            sideOffset={sideOffset}
            alignOffset={alignOffset}
            collisionPadding={collisionPadding}
            className="z-50 outline-none"
          >
            <BasePreviewCard.Popup
              data-slot="hover-card-content"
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
            </BasePreviewCard.Popup>
          </BasePreviewCard.Positioner>
        </BasePreviewCard.Portal>
      ) : null}
    </AnimatePresence>
  );
}
