"use client";

import * as React from "react";
import { PreviewCard as BasePreviewCard } from "@base-ui/react/preview-card";
import { AnimatePresence, motion, useReducedMotion, type Transition } from "motion/react";
import { cn } from "@/lib/utils";
import { ANCHORED_REVEAL, REVEAL, anchoredReveal } from "@/registry/consort/lib/motion-presets";
import { Link } from "@/registry/consort/ui/link";

/** Reduced motion: the card only fades. */
const CALM: Transition = { duration: 0.15 };

/** How long the pointer or the focus rests on the trigger before the card opens. */
const DELAY = 600;

/** Whether the card is open, so its content can play its exit. */
const OpenContext = React.createContext(false);

export type HoverCardProps = BasePreviewCard.Root.Props;

/**
 * A card that previews what a link leads to, a person, a page, a repository, once the pointer or
 * the focus rests on it. While it waits, the link's underline fills from its start; full, the card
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
  "className" | "delay" | "style"
> {
  /** How long, in ms, the pointer or the focus rests on the link before the card opens. */
  delay?: number;
  className?: string;
}

/**
 * The link that opens the card: a Consort `Link`, with an `href` to follow on a click or a tap.
 * Resting on it, the text's colour fills its line from the start of the link over `delay`,
 * steadily, then the card opens. Leaving before, it slips back.
 */
export function HoverCardTrigger({ delay = DELAY, className, ...props }: HoverCardTriggerProps) {
  return (
    <BasePreviewCard.Trigger
      data-slot="hover-card-trigger"
      delay={delay}
      render={<Link />}
      style={{ "--hover-card-delay": `${delay}ms` } as React.CSSProperties}
      className={cn(
        // Two lines: the one that fills, in the text's colour, over the Link's own.
        "bg-[image:linear-gradient(var(--consort-fg),var(--consort-fg)),linear-gradient(var(--link-line),var(--link-line))]",
        "bg-[position:0_100%,0_100%] rtl:bg-[position:100%_100%,100%_100%] bg-[size:0%_2px,100%_2px]",
        "hover:bg-[size:100%_2px,100%_2px] focus-visible:bg-[size:100%_2px,100%_2px] data-popup-open:bg-[size:100%_2px,100%_2px]",
        // Filling over the delay; emptying quickly.
        "transition-[background-size] duration-150 ease-consort-out motion-reduce:transition-none",
        "hover:duration-(--hover-card-delay) hover:ease-linear focus-visible:duration-(--hover-card-delay) focus-visible:ease-linear",
        className,
      )}
      {...props}
    />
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
            className="z-(--consort-z-overlay,50) outline-none"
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
