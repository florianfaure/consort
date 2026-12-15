"use client";

import * as React from "react";
import { Bell, Broom, CheckCheck, Close } from "@neume-icons/react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo,
} from "motion/react";
import { cn } from "@/lib/utils";
import { NumberTicker } from "@/registry/consort/components/number-ticker";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
  type PopoverProps,
} from "@/registry/consort/components/popover";
import { Tooltip } from "@/registry/consort/components/tooltip";
import { Button, buttonVariants } from "@/registry/consort/ui/button";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

/** The one spring: the counter pops, a row swiped short of the line slides back. */
const SPRING = { type: "spring", bounce: 0.3, duration: 0.4 } as const;
/** A row swiped this far, in px, or flung this fast, in px/s, is dismissed. */
const SWIPE_DISTANCE = 96;
const SWIPE_SPEED = 600;
/** How long a dismissed row takes to fly out, and the others to close the gap, in seconds. */
const FLY = 0.2;
const CLOSE = { duration: 0.22, ease: [0.32, 0.72, 0, 1] } as const;
/** The most the counter shows; past it, "99+". */
const MAX_COUNT = 99;

type CenterContext = {
  announce: (message: string) => void;
  reduceMotion: boolean;
  /** Each notification in the open panel says whether it is read, for "Clear read". */
  track: (id: string, read: boolean) => void;
};
const CenterContext = React.createContext<CenterContext | null>(null);

function useCenter(part: string) {
  const context = React.useContext(CenterContext);
  if (!context) throw new Error(`${part} must be inside a NotificationCenter.`);
  return context;
}

export interface NotificationCenterProps extends Omit<PopoverProps, "children"> {
  /** How many notifications are unread: the counter on the bell. */
  count: number;
  /** Called by "Mark all as read". Without it, the button isn't shown. */
  onReadAll?: () => void;
  /** Called by "Clear read": take the read notifications out. Without it, the button isn't shown. */
  onClearRead?: () => void;
  /** The panel's title, and the bell's name. */
  label?: string;
  /** Classes for the panel. */
  className?: string;
  /** The panel's content: `NotificationGroup`s, or an empty state. */
  children?: React.ReactNode;
}

/**
 * A bell that holds the notifications. Its counter says how many are unread, and rolls as the
 * number changes; the bell rings when one arrives. Pressed, it opens a panel of them, grouped by
 * day, under a title and a "Mark all as read". A notification is read by pressing it, and taken
 * away by swiping it aside, by its close button, or by Delete.
 *
 * It holds no notifications: render them from your own state, and keep it in step through
 * `onSelect`, `onDismiss` and `onReadAll`. Built on the Popover.
 */
export function NotificationCenter({
  count,
  onReadAll,
  onClearRead,
  label = "Notifications",
  className,
  children,
  ...props
}: NotificationCenterProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const [announcement, setAnnouncement] = React.useState("");
  const bell = React.useRef<HTMLSpanElement>(null);
  const shown = Math.min(count, MAX_COUNT);

  // A new notification rings the bell: a short swing, from its top.
  const previous = React.useRef(count);
  React.useEffect(() => {
    const rose = count > previous.current;
    previous.current = count;
    if (!rose || reduceMotion || !bell.current) return;
    animate(bell.current, { rotate: [0, -16, 13, -9, 5, 0] }, { duration: 0.6, ease: "easeOut" });
  }, [count, reduceMotion]);

  // The read notifications in the open panel: "Clear read" waits for one.
  const [read, setRead] = React.useState<ReadonlySet<string>>(() => new Set());
  const track = React.useCallback((id: string, isRead: boolean) => {
    setRead((ids) => {
      if (ids.has(id) === isRead) return ids;
      const next = new Set(ids);
      if (isRead) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  const context = React.useMemo<CenterContext>(
    () => ({ announce: setAnnouncement, reduceMotion, track }),
    [reduceMotion, track],
  );

  return (
    <CenterContext.Provider value={context}>
      <Popover {...props}>
        {/* The counter sits beside the bell, over its corner: the button clips what it holds. */}
        <span data-slot="notification-center" className="relative inline-flex">
          {/* A lone icon, so its name shows in a tooltip, as on every icon button. */}
          <Tooltip label={label}>
            <PopoverTrigger
              aria-label={count > 0 ? `${label}, ${count} unread` : label}
              data-slot="notification-center-trigger"
              className={buttonVariants({ variant: "ghost", icon: true })}
            >
              <PixelGlow strength={0.11} />
              <span ref={bell} className="inline-flex origin-top">
                <Bell size={16} />
              </span>
            </PopoverTrigger>
          </Tooltip>
          <AnimatePresence initial={false}>
            {count > 0 && (
              // Drawn here, not a Badge: a Badge is a tinted tag for a line of text, and this is
              // a solid count laid over an icon, which must stay small and read on any ground.
              <motion.span
                key="count"
                aria-hidden
                data-slot="notification-center-count"
                initial={reduceMotion ? { opacity: 0 } : { scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={reduceMotion ? { opacity: 0 } : { scale: 0, opacity: 0 }}
                transition={reduceMotion ? { duration: 0.15 } : SPRING}
                className={cn(
                  "pointer-events-none absolute -end-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1",
                  "bg-consort-fg text-[10px] leading-none font-semibold text-consort-bg tabular-nums",
                  // A ring of the page's colour lifts it off the bell.
                  "shadow-[0_0_0_2px_var(--consort-bg)]",
                )}
              >
                <NumberTicker value={shown} />
                {count > MAX_COUNT && "+"}
              </motion.span>
            )}
          </AnimatePresence>
        </span>
        <PopoverContent
          align="end"
          data-slot="notification-center-panel"
          className={cn("flex w-96 flex-col p-0", className)}
        >
          <div className="flex items-center gap-2 py-2 ps-4 pe-2 shadow-[0_1px_0_var(--consort-border)]">
            <PopoverTitle className="me-auto">{label}</PopoverTitle>
            {onReadAll && (
              <Button
                variant="ghost"
                size="sm"
                iconStart={<CheckCheck />}
                disabled={count === 0}
                onClick={() => {
                  onReadAll();
                  setAnnouncement("All notifications marked as read.");
                }}
              >
                Mark all as read
              </Button>
            )}
            {onClearRead && (
              <Button
                variant="ghost"
                size="sm"
                icon={<Broom />}
                label="Clear read"
                disabled={read.size === 0}
                onClick={() => {
                  onClearRead();
                  setAnnouncement("Read notifications cleared.");
                }}
              />
            )}
          </div>
          <div
            data-slot="notification-center-body"
            className="max-h-[min(28rem,calc(var(--available-height)-3.5rem))] overflow-x-hidden overflow-y-auto overscroll-y-contain p-1.5"
          >
            {children}
          </div>
          <span role="status" className="sr-only">
            {announcement}
          </span>
        </PopoverContent>
      </Popover>
    </CenterContext.Provider>
  );
}

export interface NotificationGroupProps extends React.ComponentProps<"section"> {
  /** What the group holds, as a short heading: "Today", "Yesterday", "Earlier". */
  label: React.ReactNode;
}

/**
 * Notifications that go together, under a heading that stays at the top as the panel scrolls.
 * Rows that come and go open and close their room.
 */
export function NotificationGroup({
  label,
  className,
  children,
  ...props
}: NotificationGroupProps) {
  const id = React.useId();
  return (
    <section
      aria-labelledby={id}
      data-slot="notification-group"
      className={cn("not-first:mt-2", className)}
      {...props}
    >
      <h3
        id={id}
        className="sticky top-0 z-10 bg-consort-bg-raised px-2.5 pt-1 pb-1.5 text-xs font-medium text-consort-fg-muted"
      >
        {label}
      </h3>
      <ul className="flex flex-col">
        <AnimatePresence initial={false}>{children}</AnimatePresence>
      </ul>
    </section>
  );
}

export interface NotificationItemProps extends Omit<
  React.ComponentProps<"li">,
  | "title"
  | "onSelect"
  | "onDrag"
  | "onDragStart"
  | "onDragEnd"
  | "onAnimationStart"
  | "onAnimationEnd"
  | "onAnimationIteration"
> {
  /** What happened, in a few words. */
  title: React.ReactNode;
  /** When, as people read it: "2 min", "Yesterday". */
  time?: React.ReactNode;
  /** Who or what it comes from: an Avatar, or an icon. */
  media?: React.ReactNode;
  /** Unread: its title is set heavier, with a dot at its end. */
  unread?: boolean;
  /** Called when the row is pressed: mark it read, and go where it leads. */
  onSelect?: () => void;
  /** Called when it is swiped away, closed or deleted: take it out of your list. */
  onDismiss?: () => void;
  /** A line or two under the title: a quote, a detail. */
  children?: React.ReactNode;
}

/**
 * A notification. Pressed, it calls `onSelect`. Swiped aside past a short way, or flung, it flies
 * out and the rows below close the gap; short of that, it slides back. Its close button, shown
 * under the pointer and with the focus, and Delete on it do the same.
 */
export function NotificationItem({
  title,
  time,
  media,
  unread = false,
  onSelect,
  onDismiss,
  className,
  children,
  ...props
}: NotificationItemProps) {
  const { announce, reduceMotion, track } = useCenter("NotificationItem");
  const id = React.useId();
  React.useEffect(() => {
    track(id, !unread);
    return () => track(id, false);
  }, [id, unread, track]);
  const row = React.useRef<HTMLDivElement>(null);
  const titleRef = React.useRef<HTMLSpanElement>(null);
  const x = useMotionValue(0);
  // It fades as it goes, gone by the time it is a row's width away.
  const opacity = useTransform(x, (v) => 1 - Math.min(1, Math.abs(v) / 320));
  const dragged = React.useRef(false);
  const leaving = React.useRef(false);

  /** Hands the focus on before the row goes: to the next row, or the one before, or the panel. */
  const passFocus = () => {
    const element = row.current;
    if (!element?.contains(document.activeElement)) return;
    const panel = element.closest<HTMLElement>('[data-slot="notification-center-panel"]');
    const rows = Array.from(
      panel?.querySelectorAll<HTMLElement>('[data-slot="notification-item-button"]') ?? [],
    );
    const at = rows.findIndex((each) => element.contains(each));
    const next = rows[at + 1] ?? rows[at - 1] ?? panel;
    next?.focus({ preventScroll: false });
  };

  /** Flies the row out the way it was going, then hands it to `onDismiss`. */
  const dismiss = (way: 1 | -1) => {
    if (!onDismiss || leaving.current) return;
    leaving.current = true;
    passFocus();
    announce(`Dismissed: ${titleRef.current?.textContent ?? "notification"}.`);
    const width = row.current?.offsetWidth ?? 320;
    if (reduceMotion) return onDismiss();
    animate(x, way * width, { duration: FLY, ease: "easeIn" }).then(onDismiss);
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const far = Math.abs(info.offset.x) > SWIPE_DISTANCE;
    const fast = Math.abs(info.velocity.x) > SWIPE_SPEED;
    if (onDismiss && (far || fast)) dismiss(info.offset.x < 0 ? -1 : 1);
    else animate(x, 0, SPRING);
  };

  return (
    <motion.li
      data-slot="notification-item"
      data-unread={unread ? "" : undefined}
      initial={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
      animate={{
        height: "auto",
        opacity: 1,
        transition: reduceMotion ? { duration: 0.15 } : CLOSE,
      }}
      exit={
        reduceMotion
          ? { opacity: 0, transition: { duration: 0.15 } }
          : { height: 0, opacity: 0, transition: CLOSE }
      }
      className={cn("relative", className)}
      {...props}
    >
      <motion.div
        ref={row}
        style={{ x, opacity }}
        drag={onDismiss && !reduceMotion ? "x" : false}
        dragDirectionLock
        dragMomentum={false}
        onDragStart={() => {
          dragged.current = true;
        }}
        onDragEnd={onDragEnd}
        className="group/notification relative py-px"
      >
        <button
          type="button"
          data-slot="notification-item-button"
          onClickCapture={(event) => {
            // The release of a swipe is not a press.
            if (!dragged.current) return;
            dragged.current = false;
            event.preventDefault();
            event.stopPropagation();
          }}
          onPointerDown={() => {
            dragged.current = false;
          }}
          onClick={onSelect}
          onKeyDown={(event) => {
            if (event.key !== "Delete" && event.key !== "Backspace") return;
            if (!onDismiss) return;
            event.preventDefault();
            dismiss(1);
          }}
          className={cn(
            "relative isolate flex w-full items-start gap-3 rounded-consort-md p-2.5 text-start",
            "outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-consort-ring",
            "before:absolute before:inset-0 before:-z-20 before:rounded-[inherit] before:bg-current/0 before:transition-colors before:duration-150",
            "[@media(hover:hover)]:hover:before:bg-current/5",
          )}
        >
          <PixelGlow strength={0.11} />
          {media && (
            <span
              data-slot="notification-item-media"
              className="mt-0.5 flex shrink-0 text-consort-fg-muted [&_svg]:size-4"
            >
              {media}
            </span>
          )}
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span
              ref={titleRef}
              className={cn(
                "text-sm text-pretty",
                unread ? "font-medium text-consort-fg" : "text-consort-fg-muted",
              )}
            >
              {title}
            </span>
            {children && (
              <span className="line-clamp-2 text-sm text-consort-fg-muted">{children}</span>
            )}
          </span>
          {/* The time, and the unread dot under it, that goes out as it is read. Under the
              pointer or with the focus, the close button takes their place. */}
          <span
            className={cn(
              "flex shrink-0 flex-col items-end gap-2 pt-0.5 transition-opacity duration-150",
              onDismiss &&
                "group-has-focus-visible/notification:opacity-0 [@media(hover:hover)]:group-hover/notification:opacity-0",
            )}
          >
            {time && <span className="text-xs text-consort-fg-subtle tabular-nums">{time}</span>}
            <span
              aria-hidden
              className={cn(
                "size-1.5 rounded-full bg-consort-fg transition-[scale,opacity] duration-200 ease-consort-out",
                unread ? "scale-100 opacity-100" : "scale-0 opacity-0",
              )}
            />
          </span>
          {unread && <span className="sr-only">, unread</span>}
        </button>
        {onDismiss && (
          // A lone icon on a row: a ghost Button, named in its tooltip.
          <div
            data-slot="notification-item-dismiss"
            className={cn(
              "absolute end-1 top-1",
              "opacity-0 transition-opacity duration-150 has-focus-visible:opacity-100",
              "group-has-focus-visible/notification:opacity-100",
              "[@media(hover:hover)]:group-hover/notification:opacity-100",
            )}
          >
            <Button
              variant="ghost"
              size="sm"
              icon={<Close />}
              label="Dismiss"
              onClick={() => dismiss(1)}
            />
          </div>
        )}
      </motion.div>
    </motion.li>
  );
}
