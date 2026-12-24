"use client";

import * as React from "react";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { AnimatePresence, motion, useReducedMotion, type Transition } from "motion/react";
import { cn } from "@/lib/utils";
import { ANCHORED_REVEAL, REVEAL, anchoredReveal } from "@/registry/consort/lib/motion-presets";

/** Reduced motion: the card only fades. */
const CALM: Transition = { duration: 0.15 };

/** How long it stays, in ms, once the pointer has left: enough to forgive a slip of the hand. */
const CLOSE_DELAY = 80;

type PeekContextValue = {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  triggerId: string;
  contentId: string;
  /** Set when the next focus on the word is a return to it, which must not open it again. */
  returningRef: React.RefObject<boolean>;
};

const PeekContext = React.createContext<PeekContextValue | null>(null);

function usePeek() {
  const context = React.useContext(PeekContext);
  if (!context) throw new Error("PeekTrigger and PeekContent go inside a Peek.");
  return context;
}

export interface PeekProps {
  children: React.ReactNode;
}

/**
 * A word in a sentence that shows something, a definition, a small card, a photo, and leads
 * nowhere: a dotted line under it says there is more. It opens at once under the pointer, on
 * keyboard focus and on a tap.
 *
 * Built on Base UI's Popover rather than its Preview Card, which the Hover Card uses: what it
 * shows can hold links and buttons, so the keyboard and a finger must reach it.
 */
export function Peek({ children }: PeekProps) {
  const [open, setOpen] = React.useState(false);
  const triggerId = React.useId();
  const contentId = React.useId();
  const returningRef = React.useRef(false);

  const onOpenChange = (next: boolean, details: BasePopover.Root.ChangeEventDetails) => {
    // The trigger answers presses itself: a mouse click must change nothing.
    if (details.reason === "trigger-press") {
      details.cancel();
      return;
    }
    // The keyboard is in the content: the pointer passing by doesn't take it away.
    if (details.reason === "trigger-hover" && !next) {
      const content = document.getElementById(contentId);
      if (content?.querySelector(":focus-visible")) {
        details.cancel();
        return;
      }
    }
    setOpen(next);
  };

  return (
    <PeekContext.Provider value={{ open, setOpen, triggerId, contentId, returningRef }}>
      <BasePopover.Root open={open} onOpenChange={onOpenChange}>
        {children}
      </BasePopover.Root>
    </PeekContext.Provider>
  );
}

export interface PeekTriggerProps extends Omit<
  BasePopover.Trigger.Props,
  | "id"
  | "className"
  | "style"
  | "render"
  | "handle"
  | "payload"
  | "openOnHover"
  | "delay"
  | "closeDelay"
> {
  className?: string;
}

/**
 * The word, or the few words, in the text's colour over a dotted line: 2 px on, 2 px off. An icon
 * put before the word lines up with it and never parts from it at the end of a line.
 *
 * A `<button>`, since it leads nowhere: a link would promise a page. The pointer and the focus
 * open it; Enter, Space and a tap open or close it. A mouse click changes nothing: what it
 * would open is already there.
 *
 * No pixels under the pointer: like a Link, it is a word in a sentence, with no surface to light.
 */
export function PeekTrigger({
  className,
  onPointerDown,
  onClick,
  onFocus,
  onBlur,
  ...props
}: PeekTriggerProps) {
  const { open, setOpen, triggerId, contentId, returningRef } = usePeek();
  // Read on press: not every browser gives a click its pointer.
  const pressedWith = React.useRef<string>(null);
  return (
    <BasePopover.Trigger
      data-slot="peek-trigger"
      openOnHover
      delay={0}
      closeDelay={CLOSE_DELAY}
      // What it shows describes the word, so a screen reader says it without going in.
      aria-describedby={open ? contentId : undefined}
      {...props}
      id={triggerId}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        pressedWith.current = event.pointerType;
      }}
      onClick={(event) => {
        onClick?.(event);
        // A key's click has no `detail`. The pointer already opened it: a mouse never closes it.
        const byMouse = event.detail > 0 && pressedWith.current === "mouse";
        setOpen((current) => byMouse || !current);
      }}
      onFocus={(event) => {
        onFocus?.(event);
        const isReturn = returningRef.current;
        returningRef.current = false;
        // Only the keyboard's focus: a tap or a click focuses it too, and opens it its own way.
        if (!isReturn && event.currentTarget.matches(":focus-visible")) setOpen(true);
      }}
      onBlur={(event) => {
        onBlur?.(event);
        // Still the active element: it is the window that lost focus, and will give it back.
        returningRef.current = document.activeElement === event.currentTarget;
      }}
      className={cn(
        // The line height of the font itself, so the dots sit where a Link's line does.
        "inline-block cursor-consort-pointer text-start leading-[normal] text-consort-fg",
        "bg-[image:repeating-linear-gradient(to_right,var(--peek-dots)_0_2px,transparent_2px_4px)]",
        "bg-[position:0_100%] bg-[size:100%_2px] bg-no-repeat",
        "[--peek-dots:var(--consort-fg-subtle)] hover:[--peek-dots:var(--consort-fg)]",
        "focus-visible:[--peek-dots:var(--consort-fg)] data-popup-open:[--peek-dots:var(--consort-fg)]",
        "has-[>svg]:inline-flex has-[>svg]:items-baseline has-[>svg]:gap-1",
        "[&>svg]:shrink-0 [&>svg]:self-center",
        "outline-2 outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
        className,
      )}
    />
  );
}

export interface PeekContentProps extends Omit<
  BasePopover.Popup.Props,
  "id" | "className" | "style" | "render" | "initialFocus" | "finalFocus"
> {
  /**
   * No card and no motion of ours: what you put in brings its own frame, and its own way in and
   * out, such as a photo that springs in.
   */
  bare?: boolean;
  className?: string;
}

/**
 * What the word shows. It opens below the word, centred on it, and above when there is no room,
 * 12 px from the text and at least 16 px from the edges of the window.
 *
 * On a card as wide as its content, up to 288 px, that comes out of the word with Consort's
 * reveal; or `bare`, with nothing around it.
 */
export function PeekContent({ bare = false, className, ...props }: PeekContentProps) {
  const { open, triggerId, contentId, returningRef } = usePeek();
  const reduceMotion = useReducedMotion() ?? false;

  // Focus goes back to the word only from inside the content. Opened by the pointer, the focus was
  // somewhere else, or nowhere: moving it to the word would open it again as it closes.
  const returnFocus = () => {
    const content = document.getElementById(contentId);
    const inside = content?.contains(document.activeElement) ?? false;
    returningRef.current = inside;
    // The return comes at once or not at all: the next focus is a visit like any other.
    if (inside) setTimeout(() => (returningRef.current = false));
    return inside && document.getElementById(triggerId);
  };

  return (
    <AnimatePresence>
      {open ? (
        <BasePopover.Portal keepMounted>
          <BasePopover.Positioner
            side="bottom"
            align="center"
            sideOffset={12}
            collisionPadding={16}
            className="z-(--consort-z-overlay,50) outline-none"
          >
            <BasePopover.Popup
              data-slot="peek-content"
              id={contentId}
              aria-labelledby={triggerId}
              // Focus stays on the word, which opened it only in passing: Tab goes in.
              initialFocus={false}
              finalFocus={returnFocus}
              render={
                bare ? undefined : (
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
                )
              }
              className={cn(
                "outline-none",
                !bare && [
                  "relative w-max max-w-[min(18rem,var(--available-width))] rounded-consort-lg bg-consort-bg-raised p-4",
                  "text-sm text-consort-fg",
                  "shadow-[0_0_0_1px_var(--consort-border),var(--consort-shadow-md)]",
                  ANCHORED_REVEAL,
                ],
                className,
              )}
              {...props}
            />
          </BasePopover.Positioner>
        </BasePopover.Portal>
      ) : null}
    </AnimatePresence>
  );
}
