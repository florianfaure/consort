"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/** How far an arrow key moves a handle, in percent of the group. */
const KEY_STEP = 10;

type Orientation = "horizontal" | "vertical";

interface PanelSpec {
  min: number;
  max: number;
  collapsible: boolean;
  collapsedSize: number;
}

interface ResizableContextValue {
  orientation: Orientation;
  sizes: readonly number[];
  specs: readonly PanelSpec[];
  panelId: (index: number) => string;
  dragging: boolean;
  /** Moves the handle after panel `index` by `delta` percent, from `base` sizes. */
  resize: (index: number, delta: number, base?: readonly number[]) => void;
  /** Collapses or expands a collapsible panel beside the handle after panel `index`. */
  toggle: (index: number) => void;
  startDrag: () => readonly number[];
  endDrag: () => void;
  groupSize: () => number;
}

const ResizableContext = React.createContext<ResizableContextValue | null>(null);
/** The number of panels before a part, so each panel and handle knows where it sits. */
const PositionContext = React.createContext(0);

function useResizable(part: string) {
  const context = React.useContext(ResizableContext);
  if (!context) throw new Error(`${part} must be used inside a ResizablePanelGroup.`);
  return context;
}

/** A size kept within its panel's bounds: under half its minimum, a collapsible one folds. */
function clampSize(spec: PanelSpec, size: number) {
  if (size < spec.min) {
    return spec.collapsible && size < (spec.min + spec.collapsedSize) / 2
      ? spec.collapsedSize
      : spec.min;
  }
  return Math.min(size, spec.max);
}

export interface ResizablePanelGroupProps extends React.ComponentProps<"div"> {
  /** `horizontal` sets the panels side by side; `vertical`, one above the other. */
  orientation?: Orientation;
  /** Called with every panel's size, in percent, when a handle moves. */
  onSizesChange?: (sizes: number[]) => void;
}

/**
 * Panels that share a space and are resized by dragging the handles between them. A panel and a
 * handle are direct children of the group, in turn. Groups nest: a panel can hold another group,
 * across.
 *
 * Built by hand on the WAI-ARIA window splitter pattern: Base UI has no splitter.
 */
export function ResizablePanelGroup({
  orientation = "horizontal",
  onSizesChange,
  className,
  children,
  ...props
}: ResizablePanelGroupProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const baseId = React.useId();
  const [dragging, setDragging] = React.useState(false);

  // The panels are read from the children, so their sizes are known on the server too.
  const items = React.Children.toArray(children);
  const panels = items.filter(
    (child): child is React.ReactElement<ResizablePanelProps> =>
      React.isValidElement(child) && child.type === ResizablePanel,
  );
  const specs = panels.map(({ props: panel }) => ({
    min: panel.minSize ?? 0,
    max: panel.maxSize ?? 100,
    collapsible: panel.collapsible ?? false,
    collapsedSize: panel.collapsedSize ?? 0,
  }));
  // Panels without a size share what the others leave.
  const given = panels.reduce((sum, { props: panel }) => sum + (panel.defaultSize ?? 0), 0);
  const unsized = panels.filter(({ props: panel }) => panel.defaultSize == null).length;
  const defaults = panels.map(
    ({ props: panel }) => panel.defaultSize ?? Math.max(0, 100 - given) / unsized,
  );
  const [state, setState] = React.useState<{ count: number; sizes: number[] } | null>(null);
  // A panel added or taken away starts the layout again.
  const sizes = state && state.count === panels.length ? state.sizes : defaults;
  // The size each collapsed panel had, to open it back to.
  const restore = React.useRef<Record<number, number>>({});
  // The sizes on screen, for a drag that runs across renders.
  const latest = React.useRef(sizes);
  React.useLayoutEffect(() => {
    latest.current = sizes;
  });

  const commit = React.useCallback(
    (next: number[]) => {
      setState({ count: next.length, sizes: next });
      onSizesChange?.(next);
    },
    [onSizesChange],
  );

  const resize = (index: number, delta: number, base: readonly number[] = sizes) => {
    const a = specs[index];
    const b = specs[index + 1];
    if (!a || !b) return;
    const total = base[index] + base[index + 1];
    let first = clampSize(a, base[index] + delta);
    let second = clampSize(b, total - first);
    first = total - second;
    // The first panel takes what the second could not; within its own bounds, the second gives.
    if (clampSize(a, first) !== first) {
      first = clampSize(a, first);
      second = total - first;
    }
    const current = latest.current;
    if (first === current[index] && second === current[index + 1]) return;
    const next = [...base];
    next[index] = first;
    next[index + 1] = second;
    commit(next);
  };

  const toggle = (index: number) => {
    // The collapsible panel before the handle, or else the one after it.
    const target = specs[index]?.collapsible ? index : index + 1;
    const spec = specs[target];
    if (!spec?.collapsible) return;
    const collapsed = sizes[target] <= spec.collapsedSize;
    const size = collapsed
      ? Math.max(restore.current[target] ?? defaults[target], spec.min)
      : spec.collapsedSize;
    if (!collapsed) restore.current[target] = sizes[target];
    const delta = size - sizes[target];
    resize(index, target === index ? delta : -delta);
  };

  const groupSize = () => {
    const group = ref.current;
    if (!group) return 1;
    const own = [...group.children].filter(
      (child) => (child as HTMLElement).dataset.slot === "resizable-panel",
    );
    return own.reduce((sum, panel) => {
      const rect = panel.getBoundingClientRect();
      return sum + (orientation === "horizontal" ? rect.width : rect.height);
    }, 0);
  };

  const context: ResizableContextValue = {
    orientation,
    sizes,
    specs,
    panelId: (index) => panels[index]?.props.id ?? `${baseId}-panel-${index}`,
    dragging,
    resize,
    toggle,
    startDrag: () => {
      setDragging(true);
      return sizes;
    },
    endDrag: () => setDragging(false),
    groupSize,
  };

  const isPanel = (child: React.ReactNode) =>
    React.isValidElement(child) && child.type === ResizablePanel;
  // Each child's place: the number of panels before it.
  const positions = items.map((_, at) => items.slice(0, at).filter(isPanel).length);
  return (
    <ResizableContext.Provider value={context}>
      <div
        ref={ref}
        data-slot="resizable-panel-group"
        data-orientation={orientation}
        data-dragging={dragging ? "" : undefined}
        className={cn(
          "flex size-full min-h-0 min-w-0 overflow-hidden",
          orientation === "vertical" && "flex-col",
          // While a handle is dragged, the page's text stays unselected.
          dragging && "select-none",
          className,
        )}
        {...props}
      >
        {items.map((child, at) => (
          <PositionContext.Provider
            key={React.isValidElement(child) ? child.key : at}
            value={positions[at]}
          >
            {child}
          </PositionContext.Provider>
        ))}
      </div>
    </ResizableContext.Provider>
  );
}

export interface ResizablePanelProps extends React.ComponentProps<"div"> {
  /** Its share of the group at first, in percent. Panels without one share what is left. */
  defaultSize?: number;
  /** The smallest it can be, in percent. */
  minSize?: number;
  /** The largest it can be, in percent. */
  maxSize?: number;
  /** It folds when dragged under half its minimum, or on a double press of its handle. */
  collapsible?: boolean;
  /** Its size folded, in percent: `0` hides it, a little more keeps a rail. */
  collapsedSize?: number;
}

/**
 * One panel of the group. It grows and shrinks with the handles beside it, and clips what it
 * holds: give its content a layout that bears being narrow, or a `minSize` that keeps it whole.
 * Folded, it carries `data-collapsed`.
 */
export function ResizablePanel(props: ResizablePanelProps) {
  // The sizes are the group's to read; the rest goes to the element.
  const {
    defaultSize: _defaultSize,
    minSize: _minSize,
    maxSize: _maxSize,
    collapsible: _collapsible,
    collapsedSize: _collapsedSize,
    className,
    style,
    ...rest
  } = props;
  void [_defaultSize, _minSize, _maxSize, _collapsible, _collapsedSize];

  const group = useResizable("ResizablePanel");
  const index = React.useContext(PositionContext);
  const size = group.sizes[index] ?? 0;
  const spec = group.specs[index];
  const collapsed = spec?.collapsible && size <= spec.collapsedSize;
  return (
    <div
      id={group.panelId(index)}
      data-slot="resizable-panel"
      data-collapsed={collapsed ? "" : undefined}
      style={{ flex: `${size} 1 0px`, ...style }}
      className={cn(
        "relative min-h-0 min-w-0 overflow-hidden",
        // A fold or a key glides on the house ease; a drag follows the pointer at once.
        "transition-[flex-grow] duration-300 ease-consort-out motion-reduce:transition-none",
        "in-data-dragging:transition-none",
        className,
      )}
      {...rest}
    />
  );
}

export interface ResizableHandleProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** What the handle resizes, for assistive tech. */
  "aria-label"?: string;
}

/**
 * The line between two panels, with a grip of pixels in its middle. Drag it with a pointer or a
 * finger, or focus it and use the arrow keys. A double press, or Enter, folds a collapsible panel
 * beside it, and opens it back.
 *
 * It lights no pixels under the pointer: the line is a pixel wide, and its grip is drawn in them.
 */
export function ResizableHandle({
  className,
  onPointerDown,
  onKeyDown,
  onDoubleClick,
  "aria-label": label = "Resize",
  ...props
}: ResizableHandleProps) {
  const group = useResizable("ResizableHandle");
  // A handle sits after the panels counted before it: it moves the last of them.
  const index = React.useContext(PositionContext) - 1;
  const horizontal = group.orientation === "horizontal";
  const spec = group.specs[index];
  const [active, setActive] = React.useState(false);
  // A panel folded to nothing beside it puts the handle against the group's edge.
  const folded = (at: number) => {
    const panel = group.specs[at];
    return !!panel?.collapsible && panel.collapsedSize === 0 && group.sizes[at] <= 0;
  };
  const edge = folded(index) ? "start" : folded(index + 1) ? "end" : undefined;

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    onPointerDown?.(event);
    if (event.defaultPrevented || event.button !== 0) return;
    event.preventDefault();
    const handle = event.currentTarget;
    handle.setPointerCapture(event.pointerId);
    handle.focus({ preventScroll: true });
    const start = horizontal ? event.clientX : event.clientY;
    const base = group.startDrag();
    const total = group.groupSize();
    const rtl = horizontal && getComputedStyle(handle).direction === "rtl";
    setActive(true);

    const move = (e: PointerEvent) => {
      const delta = ((horizontal ? e.clientX : e.clientY) - start) / total;
      group.resize(index, (rtl ? -delta : delta) * 100, base);
    };
    const end = () => {
      setActive(false);
      group.endDrag();
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", end);
      handle.removeEventListener("pointercancel", end);
    };
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", end);
    handle.addEventListener("pointercancel", end);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented || !spec) return;
    const rtl = horizontal && getComputedStyle(event.currentTarget).direction === "rtl";
    const forward = horizontal ? (rtl ? "ArrowLeft" : "ArrowRight") : "ArrowDown";
    const backward = horizontal ? (rtl ? "ArrowRight" : "ArrowLeft") : "ArrowUp";
    const size = group.sizes[index];
    let delta: number | null = null;
    if (event.key === forward) delta = KEY_STEP;
    else if (event.key === backward) delta = -KEY_STEP;
    else if (event.key === "Home")
      delta = (spec.collapsible ? spec.collapsedSize : spec.min) - size;
    else if (event.key === "End") delta = spec.max - size;
    else if (event.key === "Enter") {
      event.preventDefault();
      group.toggle(index);
      return;
    }
    if (delta === null) return;
    event.preventDefault();
    // A collapsed panel opens straight to its minimum.
    if (delta > 0 && spec.collapsible && size <= spec.collapsedSize) {
      delta = Math.max(delta, spec.min - size);
    }
    group.resize(index, delta);
  }

  return (
    // A focusable separator is a widget, the window splitter, though the lint sees a static line.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <div
      role="separator"
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      aria-label={label}
      aria-controls={group.panelId(index)}
      // The line runs across the group's direction.
      aria-orientation={horizontal ? "vertical" : "horizontal"}
      aria-valuenow={Math.round(group.sizes[index] ?? 0)}
      aria-valuemin={Math.round(spec ? (spec.collapsible ? spec.collapsedSize : spec.min) : 0)}
      aria-valuemax={Math.round(spec?.max ?? 100)}
      data-slot="resizable-handle"
      data-orientation={group.orientation}
      data-active={active ? "" : undefined}
      data-edge={edge}
      onPointerDown={handlePointerDown}
      onKeyDown={handleKeyDown}
      onDoubleClick={(event) => {
        onDoubleClick?.(event);
        if (!event.defaultPrevented) group.toggle(index);
      }}
      className={cn(
        "group/handle relative z-10 flex shrink-0 touch-none items-center justify-center outline-none",
        "bg-consort-border transition-colors duration-150",
        "[@media(hover:hover)]:hover:bg-consort-border-strong data-active:bg-consort-border-strong",
        // Against the edge, the group's own border is the line.
        "data-edge:bg-transparent",
        // A pixel-wide line, pressable well beyond it, and further for a finger.
        "after:absolute after:content-['']",
        horizontal
          ? "w-px cursor-col-resize after:inset-y-0 after:-inset-x-1.5 pointer-coarse:after:-inset-x-3"
          : "h-px cursor-row-resize after:inset-x-0 after:-inset-y-1.5 pointer-coarse:after:-inset-y-3",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        data-slot="resizable-grip"
        className={cn(
          "flex shrink-0 items-center justify-center gap-0.5 rounded-full border border-consort-border bg-consort-bg",
          "duration-300 ease-consort-spring motion-reduce:transition-none",
          // With a pointer, it shows only on the handle: hovered, dragged or focused. A finger
          // has no hover, so on a touch screen it stays.
          "[@media(hover:hover)]:scale-75 [@media(hover:hover)]:opacity-0",
          "[@media(hover:hover)]:group-hover/handle:scale-100 [@media(hover:hover)]:group-hover/handle:opacity-100",
          "group-focus-visible/handle:scale-100! group-focus-visible/handle:opacity-100!",
          "[@media(hover:hover)]:group-hover/handle:border-consort-border-strong",
          "group-data-active/handle:scale-110! group-data-active/handle:border-consort-border-strong group-data-active/handle:opacity-100!",
          "group-focus-visible/handle:outline-2 group-focus-visible/handle:outline-offset-1 group-focus-visible/handle:outline-consort-ring",
          horizontal ? "h-6 w-3 flex-col" : "h-3 w-6",
          // Against the edge, the grip steps inside, whole.
          "transition-[border-color,scale,translate,opacity]",
          horizontal
            ? "group-data-[edge=start]/handle:translate-x-2 group-data-[edge=end]/handle:-translate-x-2 rtl:group-data-[edge=start]/handle:-translate-x-2 rtl:group-data-[edge=end]/handle:translate-x-2"
            : "group-data-[edge=start]/handle:translate-y-2 group-data-[edge=end]/handle:-translate-y-2",
        )}
      >
        {/* Three pixels: the grip, in the house's pixel touch. */}
        <span className="size-0.5 bg-consort-fg-subtle" />
        <span className="size-0.5 bg-consort-fg-subtle" />
        <span className="size-0.5 bg-consort-fg-subtle" />
      </span>
    </div>
  );
}
