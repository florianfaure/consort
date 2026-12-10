"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { REVEAL, reveal } from "@/registry/consort/lib/motion-presets";

/** The icon's size, in px: Neume draws each size on its own grid, so it is asked for, not scaled. */
const ICON_SIZE = 20;

/**
 * Whether the page has hydrated. False while it does, so an empty state already on the page when
 * it loads sits still, and one that comes later, such as when a search finds nothing, rises in.
 */
const noSubscription = () => () => {};
function useHydrated() {
  return React.useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
}

export interface EmptyStateProps extends Omit<
  React.ComponentProps<"div">,
  | "onAnimationStart"
  | "onAnimationEnd"
  | "onAnimationIteration"
  | "onDrag"
  | "onDragStart"
  | "onDragEnd"
> {
  /** A Neume icon for what is missing, such as `<Inbox />`, drawn at 20 px in a tile. */
  icon?: React.ReactElement;
}

/**
 * What a list or a page shows while it has nothing: an icon in a tile, a title, a few words, and
 * the action that fills it. One that comes after the page loaded, such as when a search finds
 * nothing, rises in with Consort's reveal, and is announced.
 */
export function EmptyState({ icon, className, children, ...props }: EmptyStateProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const hydrated = useHydrated();
  return (
    <motion.div
      // Polite: announced once the screen reader is free, as a search's "no results".
      role="status"
      data-slot="empty-state"
      initial={hydrated ? (reduceMotion ? { opacity: 0 } : reveal.hidden) : false}
      animate={
        reduceMotion
          ? { opacity: 1, transition: { duration: 0.15 } }
          : { ...reveal.shown, transition: REVEAL.enter }
      }
      className={cn(
        "mx-auto flex w-full max-w-sm flex-col items-center px-6 py-10 text-center text-sm/5",
        className,
      )}
      {...props}
    >
      {icon && (
        <span
          aria-hidden
          data-slot="empty-state-icon"
          className="mb-4 grid size-11 shrink-0 place-items-center rounded-consort-lg bg-consort-bg-muted text-consort-fg-muted"
        >
          {React.cloneElement(icon as React.ReactElement<{ size?: number }>, {
            size: ICON_SIZE,
          })}
        </span>
      )}
      {children}
    </motion.div>
  );
}

/** What is missing, in a few words, in the pixel accent. */
export function EmptyStateTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-state-title"
      className={cn("font-consort-accent text-base font-medium text-consort-fg", className)}
      {...props}
    />
  );
}

/** Why it is empty, or what fills it. */
export function EmptyStateDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-state-description"
      className={cn("mt-1 text-pretty text-consort-fg-muted", className)}
      {...props}
    />
  );
}

/** One or two buttons under the words: the way to fill it. */
export function EmptyStateActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-state-actions"
      className={cn("mt-5 flex flex-wrap items-center justify-center gap-2", className)}
      {...props}
    />
  );
}
