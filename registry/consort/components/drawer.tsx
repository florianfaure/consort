"use client";

import * as React from "react";
import { Drawer as BaseDrawer } from "@base-ui/react/drawer";
import { Close } from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { playSound } from "@/registry/consort/lib/sounds";
import { Button } from "@/registry/consort/ui/button";

type Side = "bottom" | "right" | "left";

/** The swipe that closes the drawer, back towards its edge. */
const SWIPE: Record<Side, BaseDrawer.Root.Props["swipeDirection"]> = {
  bottom: "down",
  right: "right",
  left: "left",
};

/**
 * The slide, shared by the panel and the backdrop: quick off the mark and settling long, the curve
 * of a sheet pulled by a finger. Let go after a swipe, the rest of the way is as quick as the swipe
 * was. While the finger drags it, the panel follows it at once.
 */
const SLIDE = cn(
  "duration-[450ms] ease-[cubic-bezier(0.32,0.72,0,1)]",
  "data-swiping:duration-0",
  "data-ending-style:duration-[calc(var(--drawer-swipe-strength,1)*400ms)]",
);

/**
 * Each side: where the panel sits, and where it slides from. It floats 8 px from the edges, so it
 * slides 8 px further than its size, plus a hair, to leave the screen whole.
 */
const SIDES: Record<Side, { viewport: string; popup: string }> = {
  bottom: {
    viewport: "items-end justify-center",
    popup: cn(
      "max-h-[85dvh] w-full max-w-xl",
      "[transform:translateY(var(--drawer-swipe-movement-y,0px))]",
      "data-starting-style:[transform:translateY(calc(100%+0.5rem+2px))]",
      "data-ending-style:[transform:translateY(calc(100%+0.5rem+2px))]",
    ),
  },
  right: {
    viewport: "items-stretch justify-end",
    popup: cn(
      "h-full w-90 max-w-full",
      "[transform:translateX(var(--drawer-swipe-movement-x,0px))]",
      "data-starting-style:[transform:translateX(calc(100%+0.5rem+2px))]",
      "data-ending-style:[transform:translateX(calc(100%+0.5rem+2px))]",
    ),
  },
  left: {
    viewport: "items-stretch justify-start",
    popup: cn(
      "h-full w-90 max-w-full",
      "[transform:translateX(var(--drawer-swipe-movement-x,0px))]",
      "data-starting-style:[transform:translateX(calc(-100%-0.5rem-2px))]",
      "data-ending-style:[transform:translateX(calc(-100%-0.5rem-2px))]",
    ),
  },
};

const DrawerContext = React.createContext<{ side: Side; modal: boolean }>({
  side: "right",
  modal: true,
});

export interface DrawerProps extends Omit<BaseDrawer.Root.Props, "swipeDirection" | "modal"> {
  /**
   * The edge it slides from, and a swipe back towards it closes it: `right` for details and
   * settings beside the page, `left` for navigation, `bottom` for a sheet on a phone.
   */
  side?: Side;
  /**
   * `true`: the drawer holds the attention, over a dimmed and blurred page. `false`: it works
   * beside the page, which stays as it is and usable, such as an inspector or a chat; a click
   * on the page doesn't close it.
   */
  modal?: boolean;
}

/**
 * A panel that slides in from an edge of the screen, for content beside the task: details,
 * settings, a filter, a menu on a phone. Over a dimmed page, or beside a page that stays usable
 * with `modal={false}`. A swipe back towards its edge closes it.
 *
 * Built on Base UI's Drawer: focus trap, scroll lock, Escape, swipes and focus return come from
 * there.
 */
export function Drawer({ side = "right", modal = true, ...props }: DrawerProps) {
  const context = React.useMemo(() => ({ side, modal }), [side, modal]);
  return (
    <DrawerContext.Provider value={context}>
      <BaseDrawer.Root
        swipeDirection={SWIPE[side]}
        modal={modal}
        // Beside the page, a click on it is work on the page, not a wish to close the drawer.
        disablePointerDismissal={!modal}
        {...props}
        onOpenChange={(open, details) => {
          playSound(open ? "open" : "close");
          props.onOpenChange?.(open, details);
        }}
      />
    </DrawerContext.Provider>
  );
}

export type DrawerTriggerProps = BaseDrawer.Trigger.Props;

/** The button that opens the drawer. Unstyled: pass a `Button` with `render`. */
export function DrawerTrigger(props: DrawerTriggerProps) {
  return <BaseDrawer.Trigger data-slot="drawer-trigger" {...props} />;
}

export interface DrawerContentProps extends Omit<BaseDrawer.Popup.Props, "className" | "render"> {
  /** Classes for the panel: another width, for one. */
  className?: string;
}

/**
 * The panel itself, floating 8 px from the edges. Beside the page it is 360 px wide and as tall
 * as the screen; at the bottom it is as wide as the screen, up to 576 px, with a grip on top. Its
 * content scrolls when it is taller than the panel.
 */
export function DrawerContent({ className, children, ...props }: DrawerContentProps) {
  const { side, modal } = React.useContext(DrawerContext);
  return (
    <BaseDrawer.Portal>
      {modal ? (
        <BaseDrawer.Backdrop
          data-slot="drawer-backdrop"
          className={cn(
            // The page dims and blurs as the panel comes in, and clears as a finger drags it away.
            // iOS Safari: a fixed backdrop leaves a gap under its toolbar; absolute covers it.
            "fixed inset-0 z-(--consort-z-overlay,50) bg-black/20 backdrop-blur-sm supports-[-webkit-touch-callout:none]:absolute dark:bg-black/50",
            "opacity-[calc(1-var(--drawer-swipe-progress,0))] transition-opacity",
            "data-starting-style:opacity-0 data-ending-style:opacity-0",
            SLIDE,
            "motion-reduce:duration-150",
          )}
        />
      ) : null}
      <BaseDrawer.Viewport
        data-slot="drawer-viewport"
        className={cn(
          "fixed inset-0 z-(--consort-z-overlay,50) flex p-2",
          // Beside the page, the page around the panel takes the pointer.
          !modal && "pointer-events-none [&>*]:pointer-events-auto",
          SIDES[side].viewport,
        )}
      >
        <BaseDrawer.Popup
          data-slot="drawer-content"
          className={cn(
            "relative flex flex-col overflow-y-auto overscroll-contain rounded-consort-xl bg-consort-bg-raised",
            "text-sm text-consort-fg outline-none",
            "shadow-[0_0_0_1px_var(--consort-border),var(--consort-shadow-lg)]",
            "transition-transform data-swiping:select-none",
            SLIDE,
            SIDES[side].popup,
            // Reduced motion: the panel fades in and out where it stands, and still follows a finger.
            "motion-reduce:transition-opacity motion-reduce:duration-150",
            "motion-reduce:data-starting-style:[transform:none] motion-reduce:data-starting-style:opacity-0",
            "motion-reduce:data-ending-style:[transform:none] motion-reduce:data-ending-style:opacity-0",
            className,
          )}
          {...props}
        >
          {side === "bottom" ? (
            // The grip says the sheet can be swiped down; a mouse drags it from here, the text
            // below stays selectable. A sign only: Escape and the cross close it too.
            <div
              aria-hidden
              data-slot="drawer-grip"
              className="flex h-5 shrink-0 cursor-grab items-center justify-center active:cursor-grabbing"
            >
              <div className="h-1 w-10 rounded-full bg-consort-fg-subtle/30" />
            </div>
          ) : null}
          <BaseDrawer.Content
            data-slot="drawer-body"
            className={cn("flex flex-1 flex-col p-6", side === "bottom" && "pt-2")}
          >
            {children}
          </BaseDrawer.Content>
          <BaseDrawer.Close
            render={
              <Button
                variant="ghost"
                size="sm"
                icon={<Close />}
                label="Close"
                tooltip={false}
                // Centred on the title's first line.
                className={cn("absolute right-5.5", side === "bottom" ? "top-6.5" : "top-5.5")}
              />
            }
          />
        </BaseDrawer.Popup>
      </BaseDrawer.Viewport>
    </BaseDrawer.Portal>
  );
}

export type DrawerTitleProps = BaseDrawer.Title.Props;

/** The drawer's name, in the pixel accent. Assistive tech reads it when the drawer opens. */
export function DrawerTitle({ className, ...props }: DrawerTitleProps) {
  return (
    <BaseDrawer.Title
      data-slot="drawer-title"
      className={cn(
        // Room for the close cross.
        "pr-10 font-consort-accent text-lg leading-7 font-medium text-consort-fg",
        className,
      )}
      {...props}
    />
  );
}

export type DrawerDescriptionProps = BaseDrawer.Description.Props;

/** A sentence under the title. Assistive tech reads it after the title. */
export function DrawerDescription({ className, ...props }: DrawerDescriptionProps) {
  return (
    <BaseDrawer.Description
      data-slot="drawer-description"
      className={cn("mt-2 text-sm text-pretty text-consort-fg-muted", className)}
      {...props}
    />
  );
}

export type DrawerFooterProps = React.ComponentProps<"div">;

/**
 * The drawer's actions, at the foot of the panel, however short its content. On a phone they
 * stack full width, the main action on top; from 640 px they sit in a row at the end.
 */
export function DrawerFooter({ className, ...props }: DrawerFooterProps) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn(
        "mt-auto flex flex-col-reverse gap-2 pt-6 sm:flex-row sm:justify-end",
        "[&>*]:w-full sm:[&>*]:w-auto",
        className,
      )}
      {...props}
    />
  );
}

export type DrawerCloseProps = BaseDrawer.Close.Props;

/** A button that closes the drawer, like Cancel or Done. Unstyled: pass a `Button` with `render`. */
export function DrawerClose(props: DrawerCloseProps) {
  return <BaseDrawer.Close data-slot="drawer-close" {...props} />;
}
