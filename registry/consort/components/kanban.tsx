"use client";

import * as React from "react";
import {
  animate,
  LayoutGroup,
  motion,
  motionValue,
  useReducedMotion,
  type MotionValue,
} from "motion/react";
import { cn } from "@/lib/utils";
import { playSound } from "@/registry/consort/lib/sounds";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

/** The one spring: cards make room, and a dropped card lands in its slot. */
const MOVE = { type: "spring", bounce: 0.18, duration: 0.45 } as const;
/** A lifted card grows a little and leans, as if held by a corner. */
const LIFTED = { scale: 1.04 };
/** Its lean at rest, in degrees. */
const LEAN = 2;
/**
 * Moved sideways, the held card swings like a sheet held at the top: degrees per px/ms of the
 * pointer's speed, and at most. Right, it swings right; left, left; stopped, it settles back.
 */
const SWAY = 7;
const SWAY_MAX = 12;
/**
 * The swing's spring. A second spring, as it earns its place: it chases a target that changes
 * every frame, so it must keep its speed when retargeted, and it may overshoot like a pendulum.
 */
const SWING = { type: "spring", stiffness: 380, damping: 20, mass: 0.5 } as const;
/** Pixels a mouse moves before a press becomes a drag, so a click still opens the card. */
const DRAG_FROM = 4;
/** How long a finger holds a card before it lifts; before that, it scrolls the page. */
const HOLD_MS = 250;
/** How far a finger may wander while holding, in px, before it is taken for a scroll. */
const HOLD_SLOP = 8;
/** Near an edge of the board or a column, this close in px, the drag scrolls it. */
const EDGE = 48;
/** The fastest the edges scroll, in px per frame. */
const EDGE_SPEED = 14;

type Where = { column: string; index: number };

type KanbanContext = {
  /** The card being moved, by the pointer or the keyboard. */
  moving: string | null;
  mode: "pointer" | "keyboard" | null;
  instructionsId: string;
  reduceMotion: boolean;
  onPointerDown: (id: string, event: React.PointerEvent<HTMLElement>) => void;
  onKeyDown: (id: string, event: React.KeyboardEvent<HTMLElement>) => void;
  onClickCapture: (event: React.MouseEvent) => void;
};

const KanbanContext = React.createContext<KanbanContext | null>(null);

function useKanban(part: string) {
  const context = React.useContext(KanbanContext);
  if (!context) throw new Error(`${part} must be inside a Kanban.`);
  return context;
}

export interface KanbanProps<T> extends Omit<React.ComponentProps<"div">, "children"> {
  /** The cards of each column, by column id, in order. Controlled. */
  value: Record<string, T[]>;
  /** Called with the new value as a card moves: during a drag, and on each key. */
  onValueChange: (value: Record<string, T[]>) => void;
  /** The id of a card's item, the one its `KanbanCard` takes. */
  getItemId: (item: T) => string;
  /** The `KanbanColumn`s, rendered from `value`. */
  children: React.ReactNode;
}

/**
 * Columns of cards to move around. A card lifts under a drag, leaning, and the others make room
 * for it on a spring; let go, it lands in its slot. A finger holds a card a moment to lift it,
 * and scrolls the page otherwise. On the keyboard, Space lifts a card, the arrows move it, Space
 * drops it and Escape puts it back, each move announced.
 *
 * It is controlled: render the columns and their cards from `value`, and keep the value that
 * `onValueChange` gives.
 */
export function Kanban<T>({
  value,
  onValueChange,
  getItemId,
  className,
  children,
  ...props
}: KanbanProps<T>) {
  const board = React.useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion() ?? false;
  const instructionsId = React.useId();
  const groupId = React.useId();

  const [moving, setMoving] = React.useState<string | null>(null);
  const [mode, setMode] = React.useState<"pointer" | "keyboard" | null>(null);
  const [announcement, setAnnouncement] = React.useState("");

  // The latest props, for the window listeners of a drag.
  const latest = React.useRef({ value, onValueChange, getItemId });
  React.useLayoutEffect(() => {
    latest.current = { value, onValueChange, getItemId };
  });
  // The value when the move began, to put it back on Escape.
  const snapshot = React.useRef<Record<string, T[]> | null>(null);

  const locate = (id: string, from = latest.current.value): Where | null => {
    for (const [column, items] of Object.entries(from)) {
      const index = items.findIndex((item) => latest.current.getItemId(item) === id);
      if (index !== -1) return { column, index };
    }
    return null;
  };

  /** Moves a card and hands the new value over; returns it, or null when nothing moved. */
  const move = (id: string, to: Where) => {
    const current = latest.current.value;
    const from = locate(id, current);
    if (!from || (from.column === to.column && from.index === to.index)) return null;
    const item = current[from.column][from.index];
    const next = {
      ...current,
      [from.column]: current[from.column].filter((_, i) => i !== from.index),
    };
    const target = [...next[to.column]];
    target.splice(Math.max(0, Math.min(to.index, target.length)), 0, item);
    next[to.column] = target;
    latest.current.value = next;
    latest.current.onValueChange(next);
    return next;
  };

  // Words for the announcements, read from the page: a card's label, a column's title.
  const element = (selector: string) => board.current?.querySelector<HTMLElement>(selector) ?? null;
  const cardName = (id: string) => {
    const card = element(`[data-kanban-card="${CSS.escape(id)}"]`);
    return card?.dataset.label || card?.textContent?.trim().slice(0, 80) || "Card";
  };
  const columnName = (column: string) =>
    element(
      `[data-kanban-column="${CSS.escape(column)}"] [data-slot=kanban-column-title]`,
    )?.textContent?.trim() || column;
  const position = (id: string, within = latest.current.value) => {
    const where = locate(id, within);
    if (!where) return "";
    return `${columnName(where.column)}, position ${where.index + 1} of ${within[where.column].length}`;
  };

  // ── The pointer ────────────────────────────────────────────────────────────────────────────
  const drag = React.useRef<{
    id: string;
    card: HTMLElement;
    pointerType: string;
    start: { x: number; y: number };
    last: { x: number; y: number };
    offset: { x: number; y: number };
    begun: boolean;
    ghost: HTMLElement | null;
    hold: ReturnType<typeof setTimeout> | null;
    frame: number;
    /** The ghost's lean, the pointer's smoothed sideways speed, and the last sample of it. */
    tilt: MotionValue<number>;
    aim: number;
    speed: number;
    sample: { x: number; t: number };
    cleanup: () => void;
  } | null>(null);
  const suppressClick = React.useRef(false);

  /** Where a point falls: the column under it, or the nearest, and the slot among its cards. */
  const hitTest = (id: string, x: number, y: number): Where | null => {
    const columns = [
      ...(board.current?.querySelectorAll<HTMLElement>("[data-kanban-column]") ?? []),
    ];
    if (columns.length === 0) return null;
    const distance = (column: HTMLElement) => {
      const box = column.getBoundingClientRect();
      return x < box.left ? box.left - x : x > box.right ? x - box.right : 0;
    };
    const column = columns.reduce((best, each) => (distance(each) < distance(best) ? each : best));
    const list = column.querySelector<HTMLElement>("[data-slot=kanban-list]");
    if (!list) return null;
    // Laid-out positions, not the ones a card is sliding through: the slots hold still under
    // a pointer while the cards make room.
    const inList = y - list.getBoundingClientRect().top + list.scrollTop;
    const others = [...list.querySelectorAll<HTMLElement>(":scope > [data-kanban-card]")].filter(
      (card) => card.dataset.kanbanCard !== id,
    );
    const index = others.filter((card) => card.offsetTop + card.offsetHeight / 2 < inList).length;
    return { column: column.dataset.kanbanColumn ?? "", index };
  };

  /** A card's place on the screen once laid out, without the slide it may be in. */
  const slotOf = (id: string) => {
    const card = element(`[data-kanban-card="${CSS.escape(id)}"]`);
    const list = card?.parentElement;
    if (!card || !list) return null;
    const box = list.getBoundingClientRect();
    return {
      left: box.left + card.offsetLeft - list.scrollLeft,
      top: box.top + card.offsetTop - list.scrollTop,
    };
  };

  const follow = (x: number, y: number) => {
    const state = drag.current;
    if (!state?.begun || !state.ghost) return;
    state.ghost.style.left = `${x - state.offset.x}px`;
    state.ghost.style.top = `${y - state.offset.y}px`;
    const to = hitTest(state.id, x, y);
    if (to) move(state.id, to);
  };

  /** Swings the ghost with the pointer's sideways speed, sampled once a frame. */
  const sway = () => {
    const state = drag.current;
    if (!state?.begun || reduceMotion) return;
    const now = performance.now();
    const elapsed = now - state.sample.t;
    if (elapsed <= 0) return;
    const speed = (state.last.x - state.sample.x) / elapsed;
    state.speed += (speed - state.speed) * 0.45;
    // Still: it settles back to its lean exactly, not a hair off.
    if (Math.abs(state.speed) < 0.02) state.speed = 0;
    state.sample = { x: state.last.x, t: now };
    const aim = LEAN + Math.max(-SWAY_MAX, Math.min(SWAY_MAX, state.speed * SWAY));
    if (aim === state.aim || (Math.abs(aim - state.aim) < 0.05 && state.speed !== 0)) return;
    state.aim = aim;
    animate(state.tilt, aim, SWING);
  };

  /** Each frame of a drag: the swing, and the board or the column under the pointer scrolled
   * while it is near an edge. */
  const onFrame = () => {
    const state = drag.current;
    if (!state?.begun) return;
    sway();
    const { x, y } = state.last;
    const speed = (depth: number) => Math.round(EDGE_SPEED * Math.min(1, depth / EDGE));
    let scrolled = false;
    const area = board.current;
    if (area) {
      const box = area.getBoundingClientRect();
      const by =
        x < box.left + EDGE
          ? -speed(box.left + EDGE - x)
          : x > box.right - EDGE
            ? speed(x - box.right + EDGE)
            : 0;
      if (by !== 0 && area.scrollWidth > area.clientWidth) {
        area.scrollLeft += by;
        scrolled = true;
      }
    }
    const list = document
      .elementsFromPoint(x, y)
      .find((each) => each instanceof HTMLElement && each.dataset.slot === "kanban-list") as
      HTMLElement | undefined;
    if (list && list.scrollHeight > list.clientHeight) {
      const box = list.getBoundingClientRect();
      const by =
        y < box.top + EDGE
          ? -speed(box.top + EDGE - y)
          : y > box.bottom - EDGE
            ? speed(y - box.bottom + EDGE)
            : 0;
      if (by !== 0) {
        list.scrollTop += by;
        scrolled = true;
      }
    }
    if (scrolled) follow(x, y);
    state.frame = requestAnimationFrame(onFrame);
  };

  const begin = () => {
    const state = drag.current;
    if (!state || state.begun) return;
    state.begun = true;
    snapshot.current = latest.current.value;

    // The card lifts out as a copy that follows the pointer; it leaves its slot behind.
    const box = state.card.getBoundingClientRect();
    state.offset = { x: state.start.x - box.left, y: state.start.y - box.top };
    const ghost = state.card.cloneNode(true) as HTMLElement;
    for (const canvas of ghost.querySelectorAll("canvas")) canvas.remove();
    ghost.removeAttribute("data-kanban-card");
    ghost.removeAttribute("id");
    ghost.setAttribute("aria-hidden", "true");
    ghost.dataset.ghost = "";
    Object.assign(ghost.style, {
      position: "fixed",
      left: `${box.left}px`,
      top: `${box.top}px`,
      width: `${box.width}px`,
      height: `${box.height}px`,
      margin: "0",
      transform: "none",
      // Over everything, an open dialog too.
      zIndex: "calc(var(--consort-z-overlay, 50) + 10)",
      pointerEvents: "none",
    });
    document.body.append(ghost);
    state.ghost = ghost;
    state.tilt.on("change", (lean) => (ghost.style.rotate = `${lean}deg`));
    state.sample = { x: state.last.x, t: performance.now() };
    if (!reduceMotion) {
      animate(ghost, LIFTED, MOVE);
      state.aim = LEAN;
      animate(state.tilt, LEAN, MOVE);
    }
    document.body.style.cursor = "grabbing";
    document.body.style.userSelect = "none";
    if (state.pointerType === "touch") navigator.vibrate?.(8);

    setMoving(state.id);
    setMode("pointer");
    playSound("pickUp");
    setAnnouncement(`Picked up ${cardName(state.id)}. ${position(state.id)}.`);
    state.frame = requestAnimationFrame(onFrame);
  };

  const finish = (cancelled: boolean) => {
    const state = drag.current;
    drag.current = null;
    if (!state) return;
    state.cleanup();
    if (state.hold) clearTimeout(state.hold);
    cancelAnimationFrame(state.frame);
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
    if (!state.begun) return;

    suppressClick.current = true;
    setTimeout(() => (suppressClick.current = false), 0);
    if (cancelled && snapshot.current) {
      latest.current.value = snapshot.current;
      latest.current.onValueChange(snapshot.current);
    }
    const name = cardName(state.id);
    const ghost = state.ghost;
    const done = () => {
      ghost?.remove();
      setMoving(null);
      setMode(null);
    };
    // Measured once the last move is on the page: the ghost lands where the card now is.
    requestAnimationFrame(() => {
      playSound("drop");
      setAnnouncement(
        cancelled
          ? `Cancelled. ${name} is back in ${position(state.id)}.`
          : `Dropped ${name} in ${position(state.id)}.`,
      );
      const slot = slotOf(state.id);
      if (!ghost || !slot || reduceMotion) return done();
      animate(state.tilt, 0, MOVE);
      animate(ghost, { left: slot.left, top: slot.top, scale: 1 }, MOVE).then(done);
    });
  };

  const onPointerDown = (id: string, event: React.PointerEvent<HTMLElement>) => {
    if (event.button !== 0 || drag.current || mode === "keyboard") return;
    // A press on a control inside the card is that control's.
    const control = (event.target as HTMLElement).closest("a, button, input, textarea, select");
    if (control && event.currentTarget.contains(control)) return;
    const point = { x: event.clientX, y: event.clientY };

    const onMove = (e: PointerEvent) => {
      const state = drag.current;
      if (!state || e.pointerId !== event.pointerId) return;
      state.last = { x: e.clientX, y: e.clientY };
      const travelled = Math.hypot(e.clientX - state.start.x, e.clientY - state.start.y);
      if (!state.begun) {
        if (state.pointerType === "touch") {
          // Moved before the hold: it was a scroll.
          if (travelled > HOLD_SLOP) finish(false);
          return;
        }
        if (travelled < DRAG_FROM) return;
        begin();
      }
      follow(e.clientX, e.clientY);
    };
    const onUp = (e: PointerEvent) => e.pointerId === event.pointerId && finish(false);
    const onCancel = (e: PointerEvent) => e.pointerId === event.pointerId && finish(true);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !drag.current?.begun) return;
      e.preventDefault();
      finish(true);
    };
    // Once a card is lifted, a finger moves it instead of scrolling the page.
    const onTouchMove = (e: TouchEvent) => drag.current?.begun && e.preventDefault();

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchmove", onTouchMove, { passive: false });

    drag.current = {
      id,
      card: event.currentTarget,
      pointerType: event.pointerType,
      start: point,
      last: point,
      offset: { x: 0, y: 0 },
      begun: false,
      ghost: null,
      hold: event.pointerType === "touch" ? setTimeout(begin, HOLD_MS) : null,
      frame: 0,
      tilt: motionValue(0),
      aim: 0,
      speed: 0,
      sample: { x: point.x, t: 0 },
      cleanup: () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onCancel);
        window.removeEventListener("keydown", onKey);
        window.removeEventListener("touchmove", onTouchMove);
      },
    };
  };

  // A drag in progress when the board goes away is put down.
  React.useEffect(
    () => () => {
      const state = drag.current;
      if (!state) return;
      state.cleanup();
      state.ghost?.remove();
      cancelAnimationFrame(state.frame);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    },
    [],
  );

  const onClickCapture = (event: React.MouseEvent) => {
    if (!suppressClick.current) return;
    event.preventDefault();
    event.stopPropagation();
  };

  // ── The keyboard ───────────────────────────────────────────────────────────────────────────
  const onKeyDown = (id: string, event: React.KeyboardEvent<HTMLElement>) => {
    if (event.target !== event.currentTarget || drag.current) return;
    const lifted = moving === id && mode === "keyboard";
    const lift = event.key === " " || event.key === "Enter";

    if (!lifted) {
      if (!lift) return;
      event.preventDefault();
      snapshot.current = latest.current.value;
      setMoving(id);
      setMode("keyboard");
      playSound("pickUp");
      setAnnouncement(
        `Picked up ${cardName(id)}. ${position(id)}. Use the arrow keys to move it, Space to drop it, Escape to cancel.`,
      );
      return;
    }

    const put = () => {
      setMoving(null);
      setMode(null);
    };
    if (lift) {
      event.preventDefault();
      put();
      playSound("drop");
      setAnnouncement(`Dropped ${cardName(id)} in ${position(id)}.`);
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      if (snapshot.current) {
        latest.current.value = snapshot.current;
        latest.current.onValueChange(snapshot.current);
      }
      put();
      playSound("drop");
      setAnnouncement(
        `Cancelled. ${cardName(id)} is back in ${position(id, snapshot.current ?? undefined)}.`,
      );
      return;
    }
    if (event.key === "Tab") {
      put();
      playSound("drop");
      setAnnouncement(`Dropped ${cardName(id)} in ${position(id)}.`);
      return;
    }

    const where = locate(id);
    if (!where) return;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const columns = Object.keys(latest.current.value);
    const step = (by: number) => columns[columns.indexOf(where.column) + by];
    const targets: Record<string, Where | null> = {
      ArrowUp: { column: where.column, index: where.index - 1 },
      ArrowDown: { column: where.column, index: where.index + 1 },
      [rtl ? "ArrowRight" : "ArrowLeft"]: step(-1)
        ? { column: step(-1), index: where.index }
        : null,
      [rtl ? "ArrowLeft" : "ArrowRight"]: step(1) ? { column: step(1), index: where.index } : null,
    };
    if (!(event.key in targets)) return;
    event.preventDefault();
    const to = targets[event.key];
    const length = to ? (latest.current.value[to.column]?.length ?? 0) : 0;
    const within = to && to.column === where.column ? length - 1 : length;
    if (!to || to.index < 0 || to.index > within) return;
    const next = move(id, to);
    if (next) {
      playSound("tick");
      setAnnouncement(`${position(id, next)}.`);
    }
  };

  // The card keeps the focus as it moves, even into another column, where it is a new element.
  React.useLayoutEffect(() => {
    if (mode !== "keyboard" || !moving) return;
    const card = board.current?.querySelector<HTMLElement>(
      `[data-kanban-card="${CSS.escape(moving)}"]`,
    );
    if (card && document.activeElement !== card) card.focus({ preventScroll: false });
  });

  const context: KanbanContext = {
    moving,
    mode,
    instructionsId,
    reduceMotion,
    onPointerDown,
    onKeyDown,
    onClickCapture,
  };

  return (
    <KanbanContext.Provider value={context}>
      <LayoutGroup id={groupId}>
        <div
          ref={board}
          data-slot="kanban"
          role="group"
          className={cn(
            "flex items-start gap-3 overflow-x-auto overscroll-x-contain pb-2",
            className,
          )}
          {...props}
        >
          {children}
        </div>
      </LayoutGroup>
      <span id={instructionsId} className="sr-only">
        Press Space to pick up the card, the arrow keys to move it, Space again to drop it, and
        Escape to cancel.
      </span>
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </KanbanContext.Provider>
  );
}

export interface KanbanColumnProps extends Omit<React.ComponentProps<"section">, "id" | "title"> {
  /** The column's id: a key of the Kanban's `value`. */
  id: string;
  /** Its name, shown on top with the number of cards. */
  title: React.ReactNode;
  /** Something after the title: a button that adds a card, a menu. */
  action?: React.ReactNode;
}

/** A column of cards, its title and their number on top. It scrolls when it is taller than the board. */
export function KanbanColumn({
  id,
  title,
  action,
  className,
  children,
  ...props
}: KanbanColumnProps) {
  const titleId = React.useId();
  const count = React.Children.toArray(children).filter(React.isValidElement).length;
  return (
    <section
      data-kanban-column={id}
      aria-labelledby={titleId}
      className={cn(
        "flex max-h-full w-72 shrink-0 flex-col rounded-consort-lg bg-consort-bg-subtle p-1.5",
        className,
      )}
      {...props}
    >
      <div className="flex min-h-8 items-center gap-2 ps-2 pe-1 pb-1.5">
        <span
          id={titleId}
          data-slot="kanban-column-title"
          className="text-sm font-medium text-consort-fg"
        >
          {title}
        </span>
        <span aria-hidden className="text-sm text-consort-fg-muted tabular-nums">
          {count}
        </span>
        {action && <div className="ms-auto flex items-center">{action}</div>}
      </div>
      <div
        data-slot="kanban-list"
        role="list"
        className="relative flex min-h-16 flex-1 flex-col gap-1.5 overflow-y-auto overscroll-y-contain rounded-consort-md p-0.5"
      >
        {children}
      </div>
    </section>
  );
}

export interface KanbanCardProps extends Omit<
  React.ComponentProps<"div">,
  | "id"
  | "onDrag"
  | "onDragStart"
  | "onDragEnd"
  | "onAnimationStart"
  | "onAnimationEnd"
  | "onAnimationIteration"
> {
  /** The card's id: what `getItemId` gives for its item. */
  id: string;
  /** What the card is, in a few words, for the announcements as it moves. By default, its text. */
  label?: string;
}

/**
 * A card to move. A click still works on it, to open it; under a drag it lifts out and leaves
 * its slot. Drawn by hand rather than as a Card: its job is to be held, moved and dropped.
 *
 * It is an item of its column's list, focusable, rather than a button: it may hold buttons of
 * its own, such as menus that change its fields, and a button can't hold another. A press on one
 * of them is that control's, and doesn't move the card. Your own `onKeyDown` runs first: prevent
 * its default to keep a key from the card.
 */
export function KanbanCard({
  id,
  label,
  className,
  children,
  onPointerDown,
  onKeyDown,
  onClickCapture,
  ...props
}: KanbanCardProps) {
  const kanban = useKanban("KanbanCard");
  const moving = kanban.moving === id;
  const slot = moving && kanban.mode === "pointer";
  const lifted = moving && kanban.mode === "keyboard";
  return (
    <motion.div
      // Cards make room for each other, and follow themselves into another column, on the spring.
      layoutId={kanban.reduceMotion ? undefined : id}
      layout={kanban.reduceMotion ? false : "position"}
      transition={MOVE}
      data-kanban-card={id}
      data-label={label}
      data-slot-empty={slot ? "" : undefined}
      data-lifted={lifted ? "" : undefined}
      role="listitem"
      tabIndex={0}
      aria-roledescription="draggable card"
      aria-describedby={kanban.instructionsId}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (!event.defaultPrevented) kanban.onPointerDown(id, event);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!event.defaultPrevented) kanban.onKeyDown(id, event);
      }}
      onClickCapture={(event) => {
        kanban.onClickCapture(event);
        if (!event.isPropagationStopped()) onClickCapture?.(event);
      }}
      onContextMenu={(event) => slot && event.preventDefault()}
      className={cn(
        "relative isolate shrink-0 cursor-grab touch-manipulation rounded-consort-md bg-consort-bg p-3 text-start text-sm text-consort-fg select-none",
        "shadow-[0_0_0_1px_var(--consort-border),var(--consort-shadow-sm)] [-webkit-touch-callout:none]",
        // In dark mode, where a shadow barely shows, a step lighter than its column, as the Card.
        "dark:bg-[color-mix(in_oklch,var(--consort-bg-subtle),var(--consort-bg-muted))]",
        "outline-2 outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
        "[transition:scale_300ms_var(--consort-ease-spring),rotate_300ms_var(--consort-ease-spring),box-shadow_200ms_var(--consort-ease-out)]",
        // Picked up on the keyboard: it lifts and leans where it is.
        "data-lifted:scale-[1.03] data-lifted:rotate-1 data-lifted:shadow-[0_0_0_1px_var(--consort-border-strong),var(--consort-shadow-lg)]",
        "motion-reduce:data-lifted:scale-100 motion-reduce:data-lifted:rotate-0",
        // Lifted by the pointer, the copy that follows it is lifted; the card is its empty slot.
        "data-ghost:cursor-grabbing data-ghost:shadow-[0_0_0_1px_var(--consort-border-strong),var(--consort-shadow-lg)]",
        "data-slot-empty:bg-consort-bg-muted data-slot-empty:shadow-[inset_0_0_0_1px_var(--consort-border)] data-slot-empty:*:invisible",
        className,
      )}
      {...props}
    >
      <PixelGlow strength={0.11} />
      {children}
    </motion.div>
  );
}
