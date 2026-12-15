"use client";

import * as React from "react";
import { Grip } from "@neume-icons/react";
import {
  animate,
  LayoutGroup,
  motion,
  useMotionValue,
  useReducedMotion,
  type MotionValue,
} from "motion/react";
import { cn } from "@/lib/utils";
import { playSound } from "@/registry/consort/lib/sounds";
import { FieldButton } from "@/registry/consort/ui/field-button";

/** The one spring: rows make room, and a dropped row settles into its place. */
const MOVE = { type: "spring", bounce: 0.18, duration: 0.45 } as const;
/** Pixels a mouse moves before a press on the handle becomes a drag. */
const DRAG_FROM = 3;
/** Near the top or bottom of a list that scrolls, this close in px, a drag scrolls it. */
const EDGE = 40;
/** The fastest it scrolls, in px per frame. */
const EDGE_SPEED = 12;

type Row = { element: HTMLElement; y: MotionValue<number> };

type SortableContext = {
  moving: string | null;
  mode: "pointer" | "keyboard" | null;
  instructionsId: string;
  reduceMotion: boolean;
  rows: Map<string, Row>;
  handles: Map<string, HTMLElement>;
  onHandlePointerDown: (id: string, event: React.PointerEvent<HTMLElement>) => void;
  onHandleKeyDown: (id: string, event: React.KeyboardEvent<HTMLElement>) => void;
};

const SortableContext = React.createContext<SortableContext | null>(null);
const ItemContext = React.createContext<{ id: string; label?: string } | null>(null);

function useSortable(part: string) {
  const context = React.useContext(SortableContext);
  if (!context) throw new Error(`${part} must be inside a SortableList.`);
  return context;
}

export interface SortableListProps<T> extends Omit<React.ComponentProps<"ul">, "children"> {
  /** The items, in order. Controlled. */
  value: T[];
  /** Called with the new order as a row moves: during a drag, and on each key. */
  onValueChange: (value: T[]) => void;
  /** The id of an item, the one its `SortableItem` takes. */
  getItemId: (item: T) => string;
  /** The `SortableItem`s, rendered from `value`. */
  children: React.ReactNode;
}

/**
 * A list to put in order. A row is moved by its handle: dragged, it lifts and follows the
 * pointer up and down while the others make room on a spring, and settles into its place when
 * let go. On the keyboard, Space on the handle lifts the row, the arrows move it, Space drops it
 * and Escape puts it back, each move announced. A finger drags the handle at once; elsewhere on
 * the row it scrolls the page.
 *
 * It is controlled: render the rows from `value`, and keep the order `onValueChange` gives.
 * Given a height and `overflow-y-auto`, it scrolls, and a row held near its top or bottom
 * scrolls it. A box that scrolls clips on every side: let it reach 2rem past the rows, as far
 * as the lifted row's shadow, with `-mx-8 px-8 py-2`.
 */
export function SortableList<T>({
  value,
  onValueChange,
  getItemId,
  className,
  children,
  ...props
}: SortableListProps<T>) {
  const list = React.useRef<HTMLUListElement>(null);
  const reduceMotion = useReducedMotion() ?? false;
  const instructionsId = React.useId();
  const groupId = React.useId();
  const [rows] = React.useState(() => new Map<string, Row>());
  const [handles] = React.useState(() => new Map<string, HTMLElement>());

  const [moving, setMoving] = React.useState<string | null>(null);
  const [mode, setMode] = React.useState<"pointer" | "keyboard" | null>(null);
  const [announcement, setAnnouncement] = React.useState("");

  const latest = React.useRef({ value, onValueChange, getItemId });
  React.useLayoutEffect(() => {
    latest.current = { value, onValueChange, getItemId };
  });
  const snapshot = React.useRef<T[] | null>(null);

  const indexOf = (id: string, within = latest.current.value) =>
    within.findIndex((item) => latest.current.getItemId(item) === id);

  /** Moves a row to an index and hands the new order over; null when nothing moved. */
  const move = (id: string, to: number) => {
    const current = latest.current.value;
    const from = indexOf(id, current);
    const target = Math.max(0, Math.min(to, current.length - 1));
    if (from === -1 || from === target) return null;
    const next = [...current];
    const [item] = next.splice(from, 1);
    next.splice(target, 0, item);
    latest.current.value = next;
    latest.current.onValueChange(next);
    return next;
  };

  const name = (id: string) => {
    const row = rows.get(id)?.element;
    return row?.dataset.label || row?.textContent?.trim().slice(0, 80) || "Item";
  };
  const position = (id: string, within = latest.current.value) =>
    `position ${indexOf(id, within) + 1} of ${within.length}`;

  // ── The pointer ────────────────────────────────────────────────────────────────────────────
  const drag = React.useRef<{
    id: string;
    pointerId: number;
    pointerType: string;
    startY: number;
    pointerY: number;
    startTop: number;
    startScroll: number;
    /** Where the row is drawn, from the list's top: it follows the pointer. */
    top: number;
    /** The slots' extent and how far the list scrolls, taken when the drag begins: the held
     * row, drawn past them, would otherwise make the list longer as it scrolls. */
    bounds: { top: number; bottom: number; scroll: number };
    begun: boolean;
    frame: number;
    cleanup: () => void;
  } | null>(null);

  /** Draws the dragged row where the pointer holds it, over its place in the list. */
  const place = () => {
    const state = drag.current;
    const row = state && rows.get(state.id);
    if (!state?.begun || !row) return;
    row.y.set(state.top - row.element.offsetTop);
  };

  const follow = () => {
    const state = drag.current;
    const area = list.current;
    const row = state && rows.get(state.id);
    if (!state?.begun || !area || !row) return;
    const height = row.element.offsetHeight;
    const top =
      state.startTop + (state.pointerY - state.startY) + (area.scrollTop - state.startScroll);
    // Held to the list: it moves up and down within it, never out.
    state.top = Math.max(state.bounds.top, Math.min(top, state.bounds.bottom - height));
    // The slot is where the row's middle is: past the middle of another row, they swap. Taken
    // where the pointer holds it, not where it is drawn: held past the last row, a row pinned
    // over it would sit level with it and never pass it.
    const middle = top + height / 2;
    let index = 0;
    for (const item of latest.current.value) {
      const other = rows.get(latest.current.getItemId(item));
      if (!other || latest.current.getItemId(item) === state.id) continue;
      if (other.element.offsetTop + other.element.offsetHeight / 2 < middle) index++;
    }
    move(state.id, index);
    place();
  };

  /** Each frame of a drag: the list scrolls while the row is held near its top or bottom. */
  const onFrame = () => {
    const state = drag.current;
    const area = list.current;
    if (!state?.begun || !area) return;
    if (area.scrollHeight > area.clientHeight) {
      const box = area.getBoundingClientRect();
      const y = state.pointerY;
      const depth =
        y < box.top + EDGE ? y - box.top - EDGE : y > box.bottom - EDGE ? y - box.bottom + EDGE : 0;
      const step = Math.sign(depth) * Math.round(EDGE_SPEED * Math.min(1, Math.abs(depth) / EDGE));
      const scroll = Math.max(0, Math.min(area.scrollTop + step, state.bounds.scroll));
      if (scroll !== area.scrollTop) {
        area.scrollTop = scroll;
        follow();
      }
    }
    state.frame = requestAnimationFrame(onFrame);
  };

  const begin = () => {
    const state = drag.current;
    const row = state && rows.get(state.id);
    if (!state || state.begun || !row) return;
    state.begun = true;
    snapshot.current = latest.current.value;
    state.startTop = row.element.offsetTop;
    state.top = state.startTop;
    state.startScroll = list.current?.scrollTop ?? 0;
    const slots = latest.current.value
      .map((item) => rows.get(latest.current.getItemId(item))?.element)
      .filter((element): element is HTMLElement => !!element);
    const area = list.current;
    state.bounds = {
      top: slots.length ? Math.min(...slots.map((slot) => slot.offsetTop)) : 0,
      bottom: slots.length
        ? Math.max(...slots.map((slot) => slot.offsetTop + slot.offsetHeight))
        : 0,
      scroll: area ? area.scrollHeight - area.clientHeight : 0,
    };
    document.body.style.cursor = "grabbing";
    document.body.style.userSelect = "none";
    if (state.pointerType === "touch") navigator.vibrate?.(8);
    setMoving(state.id);
    setMode("pointer");
    playSound("pickUp");
    setAnnouncement(`Picked up ${name(state.id)}, ${position(state.id)}.`);
    state.frame = requestAnimationFrame(onFrame);
  };

  const finish = (cancelled: boolean) => {
    const state = drag.current;
    drag.current = null;
    if (!state) return;
    state.cleanup();
    cancelAnimationFrame(state.frame);
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
    if (!state.begun) return;
    if (cancelled && snapshot.current) {
      latest.current.value = snapshot.current;
      latest.current.onValueChange(snapshot.current);
    }
    const id = state.id;
    const label = name(id);
    // Measured once the last move is on the page: the row settles from where it is drawn.
    requestAnimationFrame(() => {
      playSound("drop");
      setAnnouncement(
        cancelled
          ? `Cancelled. ${label} is back at ${position(id)}.`
          : `Dropped ${label} at ${position(id)}.`,
      );
      const row = rows.get(id);
      const done = () => {
        setMoving(null);
        setMode(null);
      };
      if (!row || reduceMotion) {
        row?.y.set(0);
        return done();
      }
      row.y.set(state.top - row.element.offsetTop);
      animate(row.y, 0, MOVE).then(done);
    });
  };

  const onHandlePointerDown = (id: string, event: React.PointerEvent<HTMLElement>) => {
    if (event.button !== 0 || drag.current || mode !== null) return;
    event.preventDefault();
    // Focused for the keys that follow, without the ring: the pointer is what holds it. Browsers
    // ring a focus given by script, so the handle is marked until a key is pressed on it.
    event.currentTarget.dataset.pointer = "";
    event.currentTarget.focus({ preventScroll: true });
    const onMove = (e: PointerEvent) => {
      const state = drag.current;
      if (!state || e.pointerId !== state.pointerId) return;
      state.pointerY = e.clientY;
      if (!state.begun) {
        const threshold = state.pointerType === "mouse" ? DRAG_FROM : 0;
        if (Math.abs(e.clientY - state.startY) <= threshold) return;
        begin();
      }
      follow();
    };
    const onUp = (e: PointerEvent) => e.pointerId === drag.current?.pointerId && finish(false);
    const onCancel = (e: PointerEvent) => e.pointerId === drag.current?.pointerId && finish(true);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !drag.current?.begun) return;
      e.preventDefault();
      finish(true);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    window.addEventListener("keydown", onKey);
    drag.current = {
      id,
      pointerId: event.pointerId,
      pointerType: event.pointerType,
      startY: event.clientY,
      pointerY: event.clientY,
      startTop: 0,
      startScroll: 0,
      top: 0,
      bounds: { top: 0, bottom: 0, scroll: 0 },
      begun: false,
      frame: 0,
      cleanup: () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onCancel);
        window.removeEventListener("keydown", onKey);
      },
    };
  };

  // A drag in progress when the list goes away is put down.
  React.useEffect(
    () => () => {
      const state = drag.current;
      if (!state) return;
      state.cleanup();
      cancelAnimationFrame(state.frame);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    },
    [],
  );

  // ── The keyboard ───────────────────────────────────────────────────────────────────────────
  const onHandleKeyDown = (id: string, event: React.KeyboardEvent<HTMLElement>) => {
    if (drag.current) return;
    const lifted = moving === id && mode === "keyboard";
    const lift = event.key === " " || event.key === "Enter";
    if (!lifted) {
      if (!lift || mode !== null) return;
      event.preventDefault();
      snapshot.current = latest.current.value;
      setMoving(id);
      setMode("keyboard");
      playSound("pickUp");
      setAnnouncement(
        `Picked up ${name(id)}, ${position(id)}. Use the up and down arrows to move it, Space to drop it, Escape to cancel.`,
      );
      return;
    }
    const put = () => {
      setMoving(null);
      setMode(null);
    };
    if (lift || event.key === "Tab") {
      if (lift) event.preventDefault();
      put();
      playSound("drop");
      setAnnouncement(`Dropped ${name(id)} at ${position(id)}.`);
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
        `Cancelled. ${name(id)} is back at ${position(id, snapshot.current ?? undefined)}.`,
      );
      return;
    }
    const at = indexOf(id);
    const last = latest.current.value.length - 1;
    const targets: Record<string, number> = {
      ArrowUp: at - 1,
      ArrowDown: at + 1,
      Home: 0,
      End: last,
    };
    if (!(event.key in targets)) return;
    event.preventDefault();
    const next = move(id, targets[event.key]);
    if (next) {
      playSound("tick");
      setAnnouncement(`Moved to ${position(id, next)}.`);
    }
  };

  // The list was drawn again: the slots moved, so the dragged row is placed against them anew,
  // and finds its slot among them, which it couldn't before they were laid out.
  React.useLayoutEffect(() => {
    if (drag.current?.begun) follow();
  });

  // A row's handle keeps the focus as the row moves: moving it in the page can drop the focus.
  React.useLayoutEffect(() => {
    if (mode !== "keyboard" || !moving) return;
    const handle = handles.get(moving);
    if (handle && document.activeElement !== handle) handle.focus({ preventScroll: true });
    rows.get(moving)?.element.scrollIntoView({ block: "nearest" });
  });

  const context: SortableContext = {
    moving,
    mode,
    instructionsId,
    reduceMotion,
    rows,
    handles,
    onHandlePointerDown,
    onHandleKeyDown,
  };

  return (
    <SortableContext.Provider value={context}>
      <LayoutGroup id={groupId}>
        <ul
          ref={list}
          data-slot="sortable-list"
          className={cn("relative flex flex-col gap-1.5", className)}
          {...props}
        >
          {children}
        </ul>
      </LayoutGroup>
      <span id={instructionsId} className="sr-only">
        Press Space to pick up the item, the up and down arrows to move it, Space again to drop it,
        and Escape to cancel.
      </span>
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </SortableContext.Provider>
  );
}

export interface SortableItemProps extends Omit<
  React.ComponentProps<"li">,
  | "id"
  | "onDrag"
  | "onDragStart"
  | "onDragEnd"
  | "onAnimationStart"
  | "onAnimationEnd"
  | "onAnimationIteration"
> {
  /** The row's id: what `getItemId` gives for its item. */
  id: string;
  /** What the row is, in a few words, for the handle's name and the announcements. */
  label?: string;
}

/**
 * A row of the list. Put a `SortableHandle` in it, where the row is held; the rest of the row
 * is yours, links, switches and fields included.
 */
export function SortableItem({ id, label, className, children, ...props }: SortableItemProps) {
  const sortable = useSortable("SortableItem");
  const y = useMotionValue(0);
  const ref = React.useRef<HTMLLIElement>(null);
  const moving = sortable.moving === id;
  const dragging = moving && sortable.mode === "pointer";
  const lifted = moving && sortable.mode === "keyboard";

  React.useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const rows = sortable.rows;
    rows.set(id, { element, y });
    return () => {
      if (rows.get(id)?.element === element) rows.delete(id);
    };
  }, [id, y, sortable.rows]);

  return (
    <ItemContext.Provider value={{ id, label }}>
      <motion.li
        ref={ref}
        // The others make room on the spring; the dragged row follows the pointer instead.
        layout={sortable.reduceMotion || dragging ? false : "position"}
        transition={MOVE}
        style={{ y }}
        data-slot="sortable-item"
        data-label={label}
        data-dragging={dragging ? "" : undefined}
        data-lifted={lifted ? "" : undefined}
        className={cn(
          "relative flex items-center gap-2 rounded-consort-md bg-consort-bg p-1.5 pe-3 text-sm text-consort-fg",
          "shadow-[0_0_0_1px_var(--consort-border)]",
          "dark:bg-[color-mix(in_oklch,var(--consort-bg-subtle),var(--consort-bg-muted))]",
          "[transition:scale_250ms_var(--consort-ease-spring),box-shadow_200ms_var(--consort-ease-out)]",
          // Held, by the pointer or the keyboard: it lifts above the others.
          "data-dragging:z-10 data-dragging:scale-[1.02] data-dragging:shadow-[0_0_0_1px_var(--consort-border),var(--consort-shadow-lg)]",
          "data-lifted:z-10 data-lifted:scale-[1.02] data-lifted:shadow-[0_0_0_1px_var(--consort-border),var(--consort-shadow-lg)]",
          "motion-reduce:data-dragging:scale-100 motion-reduce:data-lifted:scale-100",
          className,
        )}
        {...props}
      >
        {children}
      </motion.li>
    </ItemContext.Provider>
  );
}

export interface SortableHandleProps extends Omit<
  React.ComponentProps<"button">,
  "children" | "aria-label"
> {
  /** Its name, "Reorder Inbox" by default from the row's `label`. */
  "aria-label"?: string;
}

/**
 * Where a row is held: a small grip, as a Field Button. Dragged, it moves the row; focused, Space
 * lifts the row for the arrows. A finger drags it at once, without a long press.
 */
export function SortableHandle({
  className,
  "aria-label": ariaLabel,
  onPointerDown,
  onKeyDown,
  onBlur,
  ...props
}: SortableHandleProps) {
  const sortable = useSortable("SortableHandle");
  const item = React.useContext(ItemContext);
  if (!item) throw new Error("SortableHandle must be inside a SortableItem.");
  const { id, label } = item;
  const ref = React.useCallback(
    (element: HTMLButtonElement | null) => {
      if (element) sortable.handles.set(id, element);
      else sortable.handles.delete(id);
    },
    [id, sortable.handles],
  );
  const held = sortable.moving === id;
  return (
    <FieldButton
      ref={ref}
      size="sm"
      aria-label={ariaLabel ?? (label ? `Reorder ${label}` : "Reorder")}
      aria-roledescription="sortable handle"
      aria-describedby={sortable.instructionsId}
      aria-pressed={held && sortable.mode === "keyboard"}
      data-slot="sortable-handle"
      // Yours run first; a `preventDefault` in them keeps the handle's own.
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (!event.defaultPrevented) sortable.onHandlePointerDown(id, event);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        delete event.currentTarget.dataset.pointer;
        if (!event.defaultPrevented) sortable.onHandleKeyDown(id, event);
      }}
      onBlur={(event) => {
        onBlur?.(event);
        delete event.currentTarget.dataset.pointer;
      }}
      className={cn(
        "cursor-grab touch-none",
        held && "cursor-grabbing text-consort-fg",
        "data-pointer:focus-visible:outline-transparent",
        className,
      )}
      {...props}
    >
      <Grip />
    </FieldButton>
  );
}
