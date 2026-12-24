"use client";

import * as React from "react";
import { AlertDialog } from "@base-ui/react/alert-dialog";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { AnimatePresence, motion, useReducedMotion, type Transition } from "motion/react";
import { Close } from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { playSound } from "@/registry/consort/lib/sounds";
import { Button } from "@/registry/consort/ui/button";
import { REVEAL, reveal } from "@/registry/consort/lib/motion-presets";

/** The backdrop dims at the pace of the reveal, and clears as fast as the dialog leaves. */
const DIM: Transition = { duration: 0.3, ease: REVEAL.enter.ease };
/** Reduced motion: the dialog and its backdrop only fade. */
const CALM: Transition = { duration: 0.15 };

/** Whether the dialog is open, so its content can play its exit, and whether it is an alert. */
const DialogContext = React.createContext({ open: false, alert: false });

export interface DialogProps extends BaseDialog.Root.Props {
  /**
   * A choice the person has to make, like confirming a deletion. A click outside doesn't close
   * it, it has no close cross, and assistive tech announces it as an alert dialog.
   */
  alert?: boolean;
}

/**
 * A window over the page, for a task or a choice that needs full attention. It rises in with
 * Consort's reveal over a dimmed page.
 *
 * Built on Base UI's Dialog: focus trap, scroll lock, Escape and focus return come from there.
 */
export function Dialog({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  alert = false,
  ...props
}: DialogProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen);
  const open = openProp ?? uncontrolled;
  const setOpen = React.useCallback(
    (next: boolean, details: BaseDialog.Root.ChangeEventDetails) => {
      if (openProp === undefined) setUncontrolled(next);
      playSound(next ? "open" : "close");
      onOpenChange?.(next, details);
    },
    [openProp, onOpenChange],
  );
  // An alert is Base UI's dialog in another mode: the same parts, its own root.
  const Root = (alert ? AlertDialog.Root : BaseDialog.Root) as typeof BaseDialog.Root;
  const context = React.useMemo(() => ({ open, alert }), [open, alert]);

  return (
    <DialogContext.Provider value={context}>
      <Root open={open} onOpenChange={setOpen} {...props} />
    </DialogContext.Provider>
  );
}

export type DialogTriggerProps = BaseDialog.Trigger.Props;

/** The button that opens the dialog. Unstyled: pass a `Button` with `render`. */
export function DialogTrigger(props: DialogTriggerProps) {
  return <BaseDialog.Trigger data-slot="dialog-trigger" {...props} />;
}

export interface DialogContentProps extends Omit<BaseDialog.Popup.Props, "className" | "render"> {
  className?: string;
}

/**
 * The window itself, centred over a dimmed page. Taller than the screen, the page behind it
 * scrolls instead of the window.
 */
export function DialogContent({ className, children, ...props }: DialogContentProps) {
  const { open, alert } = React.useContext(DialogContext);
  const reduceMotion = useReducedMotion() ?? false;

  return (
    <AnimatePresence>
      {open ? (
        <BaseDialog.Portal keepMounted>
          <BaseDialog.Backdrop
            data-slot="dialog-backdrop"
            render={
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: reduceMotion ? CALM : REVEAL.exit }}
                transition={reduceMotion ? CALM : DIM}
              />
            }
            // The page blurs as it dims: fading the backdrop fades the blur with it.
            // iOS Safari: a fixed backdrop leaves a gap under its toolbar; absolute covers it.
            className="fixed inset-0 z-(--consort-z-overlay,50) bg-black/20 backdrop-blur-sm supports-[-webkit-touch-callout:none]:absolute dark:bg-black/50"
          />
          <BaseDialog.Viewport className="fixed inset-0 z-(--consort-z-overlay,50) grid overflow-y-auto overscroll-contain p-4 sm:p-8">
            <BaseDialog.Popup
              data-slot="dialog-content"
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
                // `m-auto` in a grid centres the window, and lets a tall one scroll from its top.
                "relative m-auto w-full max-w-md rounded-consort-xl bg-consort-bg-raised p-6",
                "text-sm text-consort-fg outline-none",
                "shadow-[0_0_0_1px_var(--consort-border),var(--consort-shadow-lg)]",
                className,
              )}
              {...props}
            >
              {children}
              {alert ? null : (
                <BaseDialog.Close
                  render={
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={<Close />}
                      label="Close"
                      tooltip={false}
                      // Centred on the title's first line.
                      className="absolute top-5.5 right-5.5"
                    />
                  }
                />
              )}
            </BaseDialog.Popup>
          </BaseDialog.Viewport>
        </BaseDialog.Portal>
      ) : null}
    </AnimatePresence>
  );
}

export type DialogTitleProps = BaseDialog.Title.Props;

/** The dialog's name, in the pixel accent. Assistive tech reads it when the dialog opens. */
export function DialogTitle({ className, ...props }: DialogTitleProps) {
  const { alert } = React.useContext(DialogContext);
  return (
    <BaseDialog.Title
      data-slot="dialog-title"
      className={cn(
        "font-consort-accent text-lg leading-7 font-medium text-consort-fg",
        // Room for the close cross.
        !alert && "pr-10",
        className,
      )}
      {...props}
    />
  );
}

export type DialogDescriptionProps = BaseDialog.Description.Props;

/** A sentence under the title. Assistive tech reads it after the title. */
export function DialogDescription({ className, ...props }: DialogDescriptionProps) {
  return (
    <BaseDialog.Description
      data-slot="dialog-description"
      className={cn("mt-2 text-sm text-pretty text-consort-fg-muted", className)}
      {...props}
    />
  );
}

export type DialogFooterProps = React.ComponentProps<"div">;

/**
 * The dialog's actions, at its end. On a phone they stack full width, the main action on top;
 * from 640 px they sit in a row at the end, the main action last.
 */
export function DialogFooter({ className, ...props }: DialogFooterProps) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        "[&>*]:w-full sm:[&>*]:w-auto",
        className,
      )}
      {...props}
    />
  );
}

export type DialogCloseProps = BaseDialog.Close.Props;

/** A button that closes the dialog, like Cancel. Unstyled: pass a `Button` with `render`. */
export function DialogClose(props: DialogCloseProps) {
  return <BaseDialog.Close data-slot="dialog-close" {...props} />;
}
