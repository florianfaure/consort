"use client";

import * as React from "react";
import { motion, useReducedMotion, type Transition } from "motion/react";
import {
  AlertCircleSolid,
  AlertTriangleSolid,
  CheckCircleSolid,
  Close,
  InfoSolid,
} from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { REVEAL, reveal } from "@/registry/consort/lib/motion-presets";
import { Button } from "@/registry/consort/ui/button";

type Tone = "neutral" | "positive" | "warning" | "negative";
type Variant = "soft" | "outline";

/** The icon's size, in px: Neume draws each size on its own grid, so it is asked for, not scaled. */
const ICON_SIZE = 16;

/**
 * Each tone: a faint tint of its colour behind the whole message, or a stroke of it around, and
 * its icon in its ink. The tint lies over the page's own background, so whatever is behind the
 * alert doesn't show through. The words keep the page's inks, so they read the same in every
 * tone.
 */
const TONES: Record<
  Tone,
  { surface: string; stroke: string; ink: string; icon: React.ReactElement }
> = {
  neutral: {
    surface: "bg-consort-bg-muted",
    stroke: "border-consort-border",
    ink: "text-consort-fg-muted",
    icon: <InfoSolid />,
  },
  positive: {
    surface: "from-consort-positive/10 to-consort-positive/10",
    stroke: "border-consort-positive/50",
    ink: "text-consort-fg-positive",
    icon: <CheckCircleSolid />,
  },
  warning: {
    surface: "from-consort-warning/10 to-consort-warning/10",
    stroke: "border-consort-warning/50",
    ink: "text-consort-fg-warning",
    icon: <AlertTriangleSolid />,
  },
  negative: {
    surface: "from-consort-negative/10 to-consort-negative/10",
    stroke: "border-consort-negative/50",
    ink: "text-consort-fg-negative",
    icon: <AlertCircleSolid />,
  },
};

/** Leaving, the space it held closes after it, at the pace of its exit. */
const CLOSE: Transition = { duration: 0.25, ease: REVEAL.enter.ease };

/**
 * Whether the page has hydrated. False while it does, so an alert already on the page when it
 * loads sits still, and one that comes later, such as after a failed submit, rises in.
 */
const noSubscription = () => () => {};
function useHydrated() {
  return React.useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
}

export interface AlertProps extends Omit<
  React.ComponentProps<"div">,
  | "onAnimationStart"
  | "onAnimationEnd"
  | "onAnimationIteration"
  | "onDrag"
  | "onDragStart"
  | "onDragEnd"
> {
  /**
   * `neutral` for something to know, `positive` for what went well, `warning` for what needs an
   * eye before it goes wrong, `negative` for what went wrong.
   */
  tone?: Tone;
  /**
   * `soft` fills it with a faint tint of its tone, to stand out on the page. `outline` keeps the
   * page's background inside a stroke of the tone, quieter, for a card or a crowded screen.
   */
  variant?: Variant;
  /** Another icon in place of the tone's own, such as a filled Neume icon. `null` for none. */
  icon?: React.ReactElement | null;
  /**
   * Shows a cross that dismisses the alert: it leaves, the space it held closes, then this is
   * called. Without it, the alert stays.
   */
  onDismiss?: () => void;
}

/**
 * A message on the page, in a faint tint of its tone or a stroke of it, with a filled icon: a
 * title, a few words,
 * and actions if it needs them. A warning or an error is announced as it appears; a cross can
 * dismiss it, and the space it held closes after it.
 */
export function Alert({
  tone = "neutral",
  variant = "soft",
  icon,
  onDismiss,
  className,
  children,
  ...props
}: AlertProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const hydrated = useHydrated();
  const [leaving, setLeaving] = React.useState(false);
  const [gone, setGone] = React.useState(false);
  const shown = icon === undefined ? TONES[tone].icon : icon;

  if (gone) return null;

  return (
    <motion.div
      data-slot="alert-frame"
      // Rises in when it comes after the page loaded; leaving, the space it held closes.
      initial={hydrated ? { height: 0 } : false}
      animate={{ height: leaving ? 0 : "auto" }}
      transition={reduceMotion ? { duration: 0 } : { ...CLOSE, delay: leaving ? 0.1 : 0 }}
      onAnimationComplete={() => {
        if (!leaving) return;
        setGone(true);
        onDismiss?.();
      }}
      className="overflow-hidden"
    >
      <motion.div
        // A warning or an error interrupts; anything else waits its turn.
        role={tone === "warning" || tone === "negative" ? "alert" : "status"}
        data-slot="alert"
        data-tone={tone}
        data-variant={variant}
        initial={hydrated ? (reduceMotion ? { opacity: 0 } : reveal.hidden) : false}
        animate={
          leaving
            ? reduceMotion
              ? { opacity: 0, transition: { duration: 0.15 } }
              : { ...reveal.gone, transition: REVEAL.exit }
            : reduceMotion
              ? { opacity: 1, transition: { duration: 0.15 } }
              : { ...reveal.shown, transition: REVEAL.enter }
        }
        className={cn(
          "relative flex items-start gap-3 rounded-consort-lg px-4 py-3.5 text-sm/5",
          variant === "soft"
            ? cn("bg-consort-bg bg-linear-to-r", TONES[tone].surface)
            : cn("border bg-consort-bg", TONES[tone].stroke),
          onDismiss && "pr-12",
          className,
        )}
        {...props}
      >
        {shown && (
          <span
            aria-hidden
            data-slot="alert-icon"
            className={cn("flex h-5 shrink-0 items-center", TONES[tone].ink)}
          >
            {React.cloneElement(shown as React.ReactElement<{ size?: number }>, {
              size: ICON_SIZE,
            })}
          </span>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">{children}</div>
        {onDismiss && (
          <Button
            variant="ghost"
            size="sm"
            icon={<Close />}
            label="Dismiss"
            tooltip={false}
            disabled={leaving}
            onClick={() => setLeaving(true)}
            // Centred on the title's first line, in the corner.
            className="absolute top-2 right-2 text-consort-fg-subtle hover:text-consort-fg"
          />
        )}
      </motion.div>
    </motion.div>
  );
}

/** What happened, in a few words, in the pixel accent. */
export function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn("font-consort-accent font-medium text-consort-fg", className)}
      {...props}
    />
  );
}

/** What it means, or what to do about it. */
export function AlertDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn("text-pretty text-consort-fg-muted [&_p+p]:mt-2", className)}
      {...props}
    />
  );
}

/** One or two buttons under the words: what to do about it. */
export function AlertActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-actions"
      className={cn("mt-2.5 flex flex-wrap items-center gap-2", className)}
      {...props}
    />
  );
}
