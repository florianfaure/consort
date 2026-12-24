"use client";

import * as React from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useIsPresent,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type Transition,
} from "motion/react";
import { AlertCircle, AlertTriangle, CheckCircle, Close } from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { playSound, type SoundName } from "@/registry/consort/lib/sounds";
import { Button } from "@/registry/consort/ui/button";
import { Spinner } from "@/registry/consort/ui/spinner";
import { REVEAL, reveal } from "@/registry/consort/lib/motion-presets";

/** The icons' size, in px: Neume draws each size on its own grid, so it is asked for, not scaled. */
const ICON_SIZE = 16;

/**
 * The toast's icon, from Neume, asked for at its size. Anything else, an HTML or SVG element
 * included, is left as it is, fitted by CSS.
 */
function sized(icon: React.ReactNode) {
  return React.isValidElement(icon) && typeof icon.type !== "string"
    ? React.cloneElement(icon as React.ReactElement<{ size?: number }>, { size: ICON_SIZE })
    : icon;
}

/** How long a toast stays, in ms. Twice as long with an action, a warning or an error. */
const DURATION = 4000;
const DURATION_LONG = 8000;
/**
 * How many toasts show while stacked. The others wait behind, invisible, on their own timers,
 * and join the column when the stack spreads, as many as the screen holds.
 */
const VISIBLE = 3;
/** Spread out, the column keeps this much room free above it, in px. */
const ROOM_MARGIN = 64;
/** Stacked, each older toast peeks this far above the one in front and shrinks by SHRINK. */
const PEEK = 10;
const SHRINK = 0.05;
/** Spread out, the gap between two toasts, in px. */
const GAP = 8;
/** Toasts moving in the stack, and a card resizing to its new content. */
const STACK: Transition = { type: "spring", bounce: 0.15, duration: 0.5 };
/** A swipe that falls short springs back with a little give. */
const SNAP_BACK: Transition = { type: "spring", bounce: 0.3, duration: 0.4 };
/** A swiped toast keeps going the way it was thrown, quickly. */
const THROW: Transition = { duration: 0.2, ease: REVEAL.enter.ease };
/** How far a pointer travels before a press becomes a swipe, in px. */
const DRAG_THRESHOLD = 4;
/** A swipe dismisses past this distance, in px, or above this speed, in px/ms. */
const SWIPE_DISTANCE = 48;
const SWIPE_VELOCITY = 0.5;
/** The most a toast gives when pulled the way it can't go, in px. */
const RESIST_LIMIT = 8;

/** Follows the pull at first, then resists, never past the limit. */
function rubberBand(distance: number) {
  return (1 - 1 / ((distance * 0.55) / RESIST_LIMIT + 1)) * RESIST_LIMIT;
}

type Position = "bottom-right" | "bottom-center";

export type ToastTone = "default" | "success" | "warning" | "error" | "loading";

/**
 * What each tone changes: the icon and its ink, never the card. A warning or an error stays
 * longer, to be read; a loading toast stays until it is updated, with the Spinner as its icon,
 * hidden from assistive tech: the title says what is happening.
 */
const TONES: Record<ToastTone, { icon: React.ReactNode; ink: string; duration: number }> = {
  default: { icon: null, ink: "text-consort-fg", duration: DURATION },
  success: { icon: <CheckCircle />, ink: "text-consort-positive", duration: DURATION },
  warning: { icon: <AlertTriangle />, ink: "text-consort-warning", duration: DURATION_LONG },
  error: { icon: <AlertCircle />, ink: "text-consort-negative", duration: DURATION_LONG },
  loading: {
    icon: <Spinner aria-hidden />,
    ink: "text-consort-fg-subtle",
    duration: Infinity,
  },
};

/** The ways a toast can be swiped away: down, and sideways towards the nearest edge. */
function canSwipe(position: Position, axis: "x" | "y", sign: number) {
  if (axis === "y") return sign > 0;
  return position === "bottom-center" || sign > 0;
}

export interface ToastAction {
  /** The button's label: a verb, short. */
  label: string;
  /** Runs on click, then the toast closes. */
  onClick: () => void;
}

export interface ToastOptions {
  /**
   * Updates the toast with this id in place, if it is still on screen, and restarts its timer.
   * Otherwise a new toast takes it.
   */
  id?: string;
  /** A second line, in a quieter ink. */
  description?: React.ReactNode;
  /** An icon before the title, at 16 px, in place of the tone's own. */
  icon?: React.ReactNode;
  /** One button, on the right. */
  action?: ToastAction;
  /**
   * In ms. 4000 by default, 8000 with an action, a warning or an error, and `Infinity` while
   * loading: the toast stays until it is updated or dismissed.
   */
  duration?: number;
}

type ToastRecord = Omit<ToastOptions, "id" | "duration"> & {
  id: string;
  title: React.ReactNode;
  tone: ToastTone;
  duration: number;
  /** Bumped on every update: the content swaps and the timer restarts. */
  version: number;
};

// One store for the whole app: `toast()` can be called from anywhere, even outside React,
// and the Toaster renders what it holds.
let toasts: ToastRecord[] = [];
const EMPTY: ToastRecord[] = [];
const listeners = new Set<() => void>();
let count = 0;

function publish(next: ToastRecord[]) {
  toasts = next;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** What a toast sounds like as it comes, or as it turns into another tone: a wait makes none. */
const SOUND: Partial<Record<ToastTone, SoundName>> = {
  default: "open",
  warning: "open",
  success: "success",
  error: "error",
};

function show(tone: ToastTone, title: React.ReactNode, options: ToastOptions = {}) {
  const {
    id = `toast-${++count}`,
    action,
    duration = Math.max(TONES[tone].duration, action ? DURATION_LONG : 0),
    ...rest
  } = options;
  const current = toasts.find((item) => item.id === id);
  const record: ToastRecord = {
    ...rest,
    id,
    title,
    tone,
    action,
    duration,
    version: current ? current.version + 1 : 0,
  };
  const sound = SOUND[tone];
  if (sound && current?.tone !== tone) playSound(sound);
  publish(current ? toasts.map((item) => (item.id === id ? record : item)) : [record, ...toasts]);
  return id;
}

/**
 * Shows a toast, or updates one in place when `options.id` matches a toast on screen.
 * Returns its id. `toast.success`, `.warning`, `.error` and `.loading` do the same with a tone.
 */
export function toast(title: React.ReactNode, options?: ToastOptions) {
  return show("default", title, options);
}

toast.success = (title: React.ReactNode, options?: ToastOptions) => show("success", title, options);
toast.warning = (title: React.ReactNode, options?: ToastOptions) => show("warning", title, options);
toast.error = (title: React.ReactNode, options?: ToastOptions) => show("error", title, options);
/** Stays until you update it, with the same `id`, or dismiss it. */
toast.loading = (title: React.ReactNode, options?: ToastOptions) => show("loading", title, options);

/** Dismisses one toast, or every toast without an id. */
toast.dismiss = (id?: string) => {
  publish(id === undefined ? [] : toasts.filter((item) => item.id !== id));
};

export interface ToasterProps extends Omit<React.ComponentProps<"section">, "children"> {
  /** The corner toasts rise from. On a phone, they always span the bottom of the screen. */
  position?: Position;
}

type Layout = {
  /** Its offset from the bottom of the stack, in px. */
  y: number;
  scale: number;
  /** Its card's height: its own, or the front toast's while it waits behind it. */
  height: number | undefined;
  /** Stacked behind the front toast: its content fades and its buttons hide. */
  behind: boolean;
  visible: boolean;
};

/**
 * Where toasts appear. Mount it once, near the root of your app, then call `toast()`.
 *
 * Toasts rise in with Consort's reveal and stack: the newest in front, two more peeking above
 * it, smaller. Hovering or focusing the stack spreads it out and pauses every timer, so nothing
 * leaves while you read or reach for it. A toast swipes away down or sideways, with a finger or
 * a cursor, and updates in place: the old content rises out, the new rises in, and the card
 * resizes. Alt+T moves focus to the newest toast, Escape dismisses the focused one.
 */
export function Toaster({ position = "bottom-right", className, ...props }: ToasterProps) {
  const items = React.useSyncExternalStore(
    subscribe,
    () => toasts,
    () => EMPTY,
  );
  const reduceMotion = useReducedMotion() ?? false;
  const [heights, setHeights] = React.useState<Record<string, number>>({});
  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  /** A finger has no hover: a tap on the stack spreads it, a tap elsewhere stacks it again. */
  const [held, setHeld] = React.useState(false);
  const [dragging, setDragging] = React.useState(false);
  const [pageHidden, setPageHidden] = React.useState(false);
  /** How tall the spread column can grow before it leaves the screen. */
  const [room, setRoom] = React.useState(Infinity);
  const list = React.useRef<HTMLOListElement>(null);
  /** Where focus was before Alt+T, to give it back when the last focused toast goes. */
  const restore = React.useRef<HTMLElement | null>(null);

  if (items.length === 0 && held) setHeld(false);

  const expanded = hovered || focused || held;
  const paused = expanded || dragging || pageHidden;

  const report = React.useCallback((id: string, height: number | null) => {
    setHeights((previous) => {
      if (height === null) {
        if (!(id in previous)) return previous;
        const next = { ...previous };
        delete next[id];
        return next;
      }
      return previous[id] === height ? previous : { ...previous, [id]: height };
    });
  }, []);

  /** Dismisses a toast; if it held the focus, the focus moves to the next toast, or back. */
  const dismiss = React.useCallback((id: string) => {
    const root = list.current;
    const node = root?.querySelector<HTMLElement>(`[data-toast-id="${CSS.escape(id)}"]`);
    const active = document.activeElement;
    if (root && node && active instanceof HTMLElement && node.contains(active)) {
      const next = Array.from(
        root.querySelectorAll<HTMLElement>("[data-slot=toast][data-state=open]"),
      ).find((element) => element !== node);
      if (next) next.focus();
      else if (restore.current?.isConnected) restore.current.focus();
      else active.blur();
    }
    toast.dismiss(id);
  }, []);

  // Alt+T jumps to the newest toast; Escape dismisses the focused one.
  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const root = list.current;
      if (!root) return;
      if (event.key === "Escape") {
        const node =
          document.activeElement instanceof Element
            ? document.activeElement.closest<HTMLElement>("[data-toast-id]")
            : null;
        if (!node || !root.contains(node) || !node.dataset.toastId) return;
        event.preventDefault();
        dismiss(node.dataset.toastId);
        return;
      }
      if (!event.altKey || event.ctrlKey || event.metaKey || event.code !== "KeyT") return;
      const newest = root.querySelector<HTMLElement>("[data-slot=toast][data-state=open]");
      if (!newest) return;
      event.preventDefault();
      if (!root.contains(document.activeElement) && document.activeElement instanceof HTMLElement) {
        restore.current = document.activeElement;
      }
      newest.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [dismiss]);

  // A hidden page pauses the timers: a toast shouldn't come and go while nobody looks.
  React.useEffect(() => {
    const onChange = () => setPageHidden(document.hidden);
    onChange();
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, []);

  React.useEffect(() => {
    const onResize = () => setRoom(window.innerHeight - ROOM_MARGIN);
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  React.useEffect(() => {
    if (!held) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!(event.target instanceof Node) || !list.current?.contains(event.target)) setHeld(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [held]);

  const frontHeight = items[0] ? heights[items[0].id] : undefined;
  /** Spread out, how far each toast sits above the bottom: the toasts in front of it, stacked. */
  const offsets = items.map((_, index) =>
    items.slice(0, index).reduce((sum, item) => sum + (heights[item.id] ?? 0) + GAP, 0),
  );
  /** Spread out, every toast whose top stays on screen; the newest one always. */
  const tops = items.map((item, index) => offsets[index] + (heights[item.id] ?? 0));
  const shown = expanded
    ? Math.max(1, tops.filter((top) => top <= room).length)
    : Math.min(items.length, VISIBLE);
  const layouts = items.map<Layout>((item, index) => {
    const behind = !expanded && index > 0;
    return {
      y: expanded ? -offsets[index] : -index * PEEK,
      scale: expanded ? 1 : 1 - index * SHRINK,
      height: behind ? frontHeight : heights[item.id],
      behind,
      visible: index < shown,
    };
  });
  // The area that keeps the stack spread while the pointer moves from toast to toast.
  const area = expanded
    ? (tops[shown - 1] ?? 0)
    : (frontHeight ?? 0) + PEEK * Math.max(shown - 1, 0);

  return (
    <section
      aria-label="Notifications (Alt+T)"
      aria-live="polite"
      aria-relevant="additions text"
      aria-atomic="false"
      data-slot="toaster"
      className={cn(
        "pointer-events-none fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-(--consort-z-overlay,50)",
        "sm:inset-x-auto sm:bottom-6 sm:w-90",
        position === "bottom-right" ? "sm:right-6" : "sm:left-1/2 sm:-translate-x-1/2",
        className,
      )}
      {...props}
    >
      <ol
        ref={list}
        className="pointer-events-auto relative"
        style={{ height: area }}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") setHovered(true);
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") setHovered(false);
        }}
        onFocus={() => setFocused(true)}
        onBlur={(event) => {
          if (
            event.relatedTarget instanceof Node &&
            event.currentTarget.contains(event.relatedTarget)
          )
            return;
          setFocused(false);
          restore.current = null;
        }}
      >
        <AnimatePresence>
          {items.map((item, index) => (
            <ToastItem
              key={item.id}
              item={item}
              layout={layouts[index]}
              zIndex={items.length - index}
              position={position}
              paused={paused}
              reduceMotion={reduceMotion}
              onHeight={report}
              onDismiss={dismiss}
              onDragChange={setDragging}
              onTap={() => setHeld((value) => !value)}
            />
          ))}
        </AnimatePresence>
      </ol>
    </section>
  );
}

type Gesture = {
  pointer: number;
  startX: number;
  startY: number;
  axis: "x" | "y" | null;
  /** The offset and time of the last move, and the speed between the last two, in px/ms. */
  last: number;
  time: number;
  velocity: number;
};

function ToastItem({
  item,
  layout,
  zIndex,
  position,
  paused,
  reduceMotion,
  onHeight,
  onDismiss,
  onDragChange,
  onTap,
}: {
  item: ToastRecord;
  layout: Layout;
  zIndex: number;
  position: Position;
  paused: boolean;
  reduceMotion: boolean;
  onHeight: (id: string, height: number | null) => void;
  onDismiss: (id: string) => void;
  onDragChange: (dragging: boolean) => void;
  onTap: () => void;
}) {
  const present = useIsPresent();
  const icon = sized(item.icon ?? TONES[item.tone].icon);
  const content = React.useRef<HTMLDivElement>(null);
  const remaining = React.useRef(item.duration);
  /** Set by a swipe that dismisses: the exit keeps going that way instead of rising. */
  const thrown = React.useRef<{ x: number; y: number } | null>(null);
  const gesture = React.useRef<Gesture | null>(null);
  /** A swipe ends on a click: it is swallowed, so a swipe across a button doesn't press it. */
  const swiped = React.useRef(false);
  const [dragging, setDragging] = React.useState(false);
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const dragOpacity = useTransform(
    () => 1 - Math.min(Math.hypot(dragX.get(), dragY.get()) / 200, 1) * 0.6,
  );

  // The natural height of the content, reported on every change: the stack places itself
  // from these, and the card animates to them.
  React.useLayoutEffect(() => {
    const node = content.current;
    if (!node) return;
    const measure = () => onHeight(item.id, node.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => {
      observer.disconnect();
      onHeight(item.id, null);
    };
  }, [item.id, onHeight]);

  // An update restarts the timer. This effect runs before the timer's, which reads it.
  React.useEffect(() => {
    remaining.current = item.duration;
  }, [item.version, item.duration]);

  // The timer runs only while nothing pauses the stack, and keeps what is left between runs.
  React.useEffect(() => {
    if (paused || !present || !Number.isFinite(remaining.current)) return;
    const start = performance.now();
    const timer = window.setTimeout(() => toast.dismiss(item.id), Math.max(remaining.current, 0));
    return () => {
      window.clearTimeout(timer);
      remaining.current -= performance.now() - start;
    };
  }, [paused, present, item.id, item.version]);

  const endDrag = () => {
    setDragging(false);
    onDragChange(false);
  };

  const snapBack = () => {
    animate(dragX, 0, reduceMotion ? { duration: 0 } : SNAP_BACK);
    animate(dragY, 0, reduceMotion ? { duration: 0 } : SNAP_BACK);
  };

  const calm: Transition = { default: { duration: 0 }, opacity: { duration: 0.2 } };
  const exitTo = () => {
    if (thrown.current) {
      return {
        x: `${thrown.current.x * 100}%`,
        y: layout.y + thrown.current.y * 64,
        opacity: 0,
        transition: reduceMotion ? calm : THROW,
      };
    }
    if (reduceMotion) return { opacity: 0, transition: calm };
    return { ...reveal.gone, y: layout.y + reveal.gone.y, transition: REVEAL.exit };
  };

  return (
    <motion.li
      data-slot="toast"
      data-toast-id={item.id}
      data-state={present ? "open" : "closed"}
      // Focusable, like a message in a list: Alt+T lands here and a screen reader reads it all.
      tabIndex={0}
      inert={!present || !layout.visible}
      initial={reduceMotion ? { opacity: 0, y: layout.y } : { ...reveal.hidden, y: REVEAL.lift }}
      animate={{
        opacity: layout.visible ? 1 : 0,
        filter: "blur(0px)",
        transitionEnd: { filter: "none" },
        y: layout.y,
        scale: layout.scale,
      }}
      exit="exit"
      variants={{ exit: exitTo }}
      transition={
        reduceMotion ? calm : { default: STACK, opacity: REVEAL.enter, filter: REVEAL.enter }
      }
      style={{ zIndex, transformOrigin: "top center" }}
      className={cn(
        "group/toast absolute inset-x-0 bottom-0 rounded-consort-lg",
        "outline-2 outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
        "transition-[outline-color] duration-200 ease-consort-out",
        !layout.visible && "pointer-events-none",
      )}
    >
      <motion.div
        style={{ x: dragX, y: dragY, opacity: dragOpacity }}
        className={cn("relative touch-none", dragging && "cursor-grabbing select-none")}
        onPointerDown={(event) => {
          if (event.button !== 0 || !present) return;
          swiped.current = false;
          gesture.current = {
            pointer: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            axis: null,
            last: 0,
            time: event.timeStamp,
            velocity: 0,
          };
        }}
        onPointerMove={(event) => {
          const g = gesture.current;
          if (!g || event.pointerId !== g.pointer) return;
          const dx = event.clientX - g.startX;
          const dy = event.clientY - g.startY;
          if (!g.axis) {
            if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
            g.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
            event.currentTarget.setPointerCapture(event.pointerId);
            swiped.current = true;
            setDragging(true);
            onDragChange(true);
          }
          const distance = g.axis === "x" ? dx : dy;
          const sign = Math.sign(distance);
          const value = canSwipe(position, g.axis, sign)
            ? distance
            : sign * rubberBand(Math.abs(distance));
          (g.axis === "x" ? dragX : dragY).set(value);
          const elapsed = event.timeStamp - g.time;
          if (elapsed > 0) g.velocity = 0.7 * ((value - g.last) / elapsed) + 0.3 * g.velocity;
          g.last = value;
          g.time = event.timeStamp;
        }}
        onPointerUp={(event) => {
          const g = gesture.current;
          gesture.current = null;
          if (!g || event.pointerId !== g.pointer) return;
          if (!g.axis) {
            const onButton = event.target instanceof Element && event.target.closest("button, a");
            if (event.pointerType !== "mouse" && !onButton) onTap();
            return;
          }
          endDrag();
          const sign = Math.sign(g.last);
          // A finger that stopped before lifting has no speed left.
          const velocity = event.timeStamp - g.time > 100 ? 0 : g.velocity;
          const far = Math.abs(g.last) > SWIPE_DISTANCE || velocity * sign > SWIPE_VELOCITY;
          if (sign !== 0 && canSwipe(position, g.axis, sign) && far) {
            thrown.current = { x: g.axis === "x" ? sign : 0, y: g.axis === "y" ? sign : 0 };
            onDismiss(item.id);
          } else {
            snapBack();
          }
        }}
        onPointerCancel={() => {
          if (gesture.current?.axis) {
            endDrag();
            snapBack();
          }
          gesture.current = null;
        }}
        onClickCapture={(event) => {
          if (!swiped.current) return;
          swiped.current = false;
          event.preventDefault();
          event.stopPropagation();
        }}
      >
        <motion.div
          initial={false}
          animate={{ height: layout.height ?? "auto" }}
          transition={reduceMotion ? { duration: 0 } : STACK}
          className={cn(
            "overflow-hidden rounded-consort-lg bg-consort-bg-raised",
            "shadow-[0_0_0_1px_var(--consort-border),var(--consort-shadow-md)]",
          )}
        >
          <div ref={content} className="relative">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={item.version}
                initial={reduceMotion ? { opacity: 0 } : reveal.hidden}
                animate={{ ...reveal.shown, opacity: layout.behind ? 0 : 1 }}
                exit={
                  reduceMotion
                    ? { opacity: 0, transition: { duration: 0 } }
                    : { ...reveal.gone, transition: REVEAL.exit }
                }
                transition={reduceMotion ? { duration: 0 } : REVEAL.enter}
                className="flex w-full items-start gap-3 px-4 py-3.5"
              >
                {icon ? (
                  <span className={cn("mt-0.5 flex shrink-0 [&_svg]:size-4", TONES[item.tone].ink)}>
                    {icon}
                  </span>
                ) : null}
                <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-sm/5">
                  <div className="font-consort-accent font-medium text-consort-fg">
                    {item.title}
                  </div>
                  {item.description ? (
                    <div className="text-consort-fg-muted">{item.description}</div>
                  ) : null}
                </div>
                {item.action ? (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      item.action?.onClick();
                      onDismiss(item.id);
                    }}
                    className="-my-1 self-center"
                  >
                    {item.action.label}
                  </Button>
                ) : null}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>

        <button
          type="button"
          aria-label="Dismiss"
          onClick={() => onDismiss(item.id)}
          className={cn(
            "absolute -top-2 -left-2 grid size-6 cursor-consort-pointer place-items-center rounded-full",
            "bg-consort-bg-raised text-consort-fg-subtle shadow-[0_0_0_1px_var(--consort-border)] hover:text-consort-fg",
            "outline-2 outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
            "transition-[opacity,color] duration-200 ease-consort-out",
            // Always there for a finger; with a mouse, it shows on hover or focus.
            "pointer-fine:opacity-0 pointer-fine:group-hover/toast:opacity-100 pointer-fine:group-focus-within/toast:opacity-100",
            layout.behind && "pointer-events-none opacity-0 pointer-fine:opacity-0",
          )}
        >
          <Close size={12} />
        </button>
      </motion.div>
    </motion.li>
  );
}
