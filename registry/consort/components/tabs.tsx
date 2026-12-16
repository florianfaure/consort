"use client";

import * as React from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type Transition,
} from "motion/react";
import { cn } from "@/lib/utils";
import { playSound } from "@/registry/consort/lib/sounds";
import { REVEAL, reveal } from "@/registry/consort/lib/motion-presets";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";
import { scrollFadeMask } from "@/registry/consort/ui/scroll-fade";

/**
 * The underline travels like the Switch's thumb: two edges on two springs. The leading edge
 * leaves at once; the trailing one waits a beat and follows on a looser spring, so the line
 * stretches on the way and draws back in when it lands.
 */
const LEAD: Transition = { type: "spring", bounce: 0, duration: 0.36 };
const TRAIL: Transition = { type: "spring", bounce: 0.3, duration: 0.6, delay: 0.05 };
/** The hover pill gliding from tab to tab, and fading in or out. */
const GLIDE: Transition = { type: "spring", bounce: 0, duration: 0.3 };
const FADE: Transition = { duration: 0.15 };
/** Under a press the pill sinks, like the Segmented Control's thumb, and springs back. */
const PRESS: Transition = { type: "spring", bounce: 0, duration: 0.2 };
const RELEASE: Transition = { type: "spring", bounce: 0.2, duration: 0.45 };
/** The underline sits under the label, inset like the trigger's horizontal padding. */
const UNDERLINE_INSET = 12;
/** Room left around a tab scrolled into view, and the width of the overflow fades, in px. */
const SCROLL_MARGIN = 24;

type TabsContextValue = {
  baseId: string;
  value: string | undefined;
  select: (value: string) => void;
  /** False until the first change: the first panel is simply there, later ones reveal. */
  changed: React.RefObject<boolean>;
  /** The height of the panel on screen when the tab changed, so the next one grows from it. */
  panelHeight: React.RefObject<number>;
  reduceMotion: boolean;
};

const TabsContext = React.createContext<TabsContextValue | null>(null);

function useTabs(part: string) {
  const context = React.useContext(TabsContext);
  if (!context) throw new Error(`${part} must be used inside Tabs.`);
  return context;
}

/** A value made safe for an id. */
const idPart = (value: string) => value.replace(/[^\w-]/g, "_");

export interface TabsProps extends Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> {
  /** The active tab, when you control it. */
  value?: string;
  /** The tab active on first render, when you don't. */
  defaultValue?: string;
  /** Called with the new value when a tab is clicked or reached with the arrow keys. */
  onValueChange?: (value: string) => void;
}

/**
 * Tabs that switch between panels of content.
 *
 * The WAI-ARIA tabs pattern, by hand: one tab stop in the list, arrows, Home and End move and
 * select (automatic activation). An underline travels to the active tab like a drop, a round
 * pill follows the cursor across the tabs and sinks under a press, and panels hand over with
 * Consort's reveal while the height eases between panels of different sizes.
 */
export function Tabs({
  value: valueProp,
  defaultValue,
  onValueChange,
  className,
  children,
  ...props
}: TabsProps) {
  const baseId = React.useId();
  const isControlled = valueProp !== undefined;
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue);
  const value = isControlled ? valueProp : uncontrolled;
  const reduceMotion = useReducedMotion() ?? false;
  const changed = React.useRef(false);
  const panelHeight = React.useRef(0);

  const select = React.useCallback(
    (next: string) => {
      if (next === value) return;
      changed.current = true;
      // The panel on screen, measured now, mid-animation or not: the next one grows from there.
      const current =
        value === undefined ? null : document.getElementById(`${baseId}-panel-${idPart(value)}`);
      panelHeight.current = current?.offsetHeight ?? 0;
      if (!isControlled) setUncontrolled(next);
      playSound("tap");
      onValueChange?.(next);
    },
    [value, isControlled, onValueChange, baseId],
  );

  const context = React.useMemo(
    () => ({ baseId, value, select, changed, panelHeight, reduceMotion }),
    [baseId, value, select, reduceMotion],
  );

  return (
    <TabsContext.Provider value={context}>
      <div data-slot="tabs" className={cn("relative flex flex-col gap-4", className)} {...props}>
        {children}
      </div>
    </TabsContext.Provider>
  );
}

type ListContextValue = {
  hover: (tab: HTMLElement) => void;
  /** Sinks the pill under a held tab; a finger also brings the pill, which a cursor already has. */
  press: (tab: HTMLElement, pressed: boolean, touch: boolean) => void;
};

const ListContext = React.createContext<ListContextValue | null>(null);

export type TabsListProps = React.ComponentProps<"div">;

/**
 * The row of tabs. It scrolls sideways when the tabs don't fit, with soft fades on the edges
 * that overflow, and keeps the active tab in view. Props go to the `tablist`; `className` goes
 * to the outer element that draws the baseline.
 */
export function TabsList({ className, children, ...props }: TabsListProps) {
  const tabs = useTabs("TabsList");
  const scroller = React.useRef<HTMLDivElement>(null);
  const content = React.useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = React.useState({ start: false, end: false });

  // The underline's two edges, and the hover pill.
  const left = useMotionValue(0);
  const right = useMotionValue(0);
  const pillX = useMotionValue(0);
  const pillWidth = useMotionValue(0);
  const pillOpacity = useMotionValue(0);
  const pillScale = useMotionValue(1);

  /** Hidden until the underline has a tab to sit under. */
  const underlineOpacity = useMotionValue(0);
  const latest = React.useRef({ value: tabs.value, reduceMotion: tabs.reduceMotion, ready: false });
  React.useLayoutEffect(() => {
    latest.current = { ...latest.current, value: tabs.value, reduceMotion: tabs.reduceMotion };
  });

  const activeTab = React.useCallback(() => {
    const value = latest.current.value;
    if (value === undefined) return null;
    return (
      content.current?.querySelector<HTMLElement>(
        `[role=tab][data-value="${CSS.escape(value)}"]`,
      ) ?? null
    );
  }, []);

  /** Sends the underline under the active tab: the edge in front leads, the one behind trails. */
  const placeUnderline = React.useCallback(
    (animated: boolean) => {
      const tab = activeTab();
      underlineOpacity.jump(tab ? 1 : 0);
      if (!tab) return;
      const l = tab.offsetLeft + UNDERLINE_INSET;
      const r = tab.offsetLeft + tab.offsetWidth - UNDERLINE_INSET;
      if (!animated || latest.current.reduceMotion) {
        left.jump(l);
        right.jump(r);
        return;
      }
      const forward = l >= left.get();
      animate(left, l, forward ? TRAIL : LEAD);
      animate(right, r, forward ? LEAD : TRAIL);
    },
    [activeTab, left, right, underlineOpacity],
  );

  /** Scrolls the list just enough to show the active tab with some room around it. */
  const revealActive = React.useCallback(
    (smooth: boolean) => {
      const tab = activeTab();
      const box = scroller.current;
      if (!tab || !box) return;
      const start = tab.offsetLeft - SCROLL_MARGIN;
      const end = tab.offsetLeft + tab.offsetWidth + SCROLL_MARGIN - box.clientWidth;
      const target = box.scrollLeft > start ? start : box.scrollLeft < end ? end : box.scrollLeft;
      if (target === box.scrollLeft) return;
      box.scrollTo({
        left: target,
        behavior: smooth && !latest.current.reduceMotion ? "smooth" : "auto",
      });
    },
    [activeTab],
  );

  const measureOverflow = React.useCallback(() => {
    const box = scroller.current;
    if (!box) return;
    const start = box.scrollLeft > 1;
    const end = box.scrollLeft + box.clientWidth < box.scrollWidth - 1;
    setOverflow((previous) =>
      previous.start === start && previous.end === end ? previous : { start, end },
    );
  }, []);

  // A mouse wheel only scrolls vertically: over a row that overflows, it scrolls the row
  // instead, until the row reaches its end and the page takes over again.
  React.useEffect(() => {
    const box = scroller.current;
    if (!box) return;
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      const max = box.scrollWidth - box.clientWidth;
      if (max <= 1) return;
      const atEnd = event.deltaY > 0 ? box.scrollLeft >= max - 1 : box.scrollLeft <= 1;
      if (atEnd) return;
      event.preventDefault();
      box.scrollLeft += event.deltaY;
    };
    box.addEventListener("wheel", onWheel, { passive: false });
    return () => box.removeEventListener("wheel", onWheel);
  }, []);

  // First placement, before paint, then again on every resize (fonts loading, a parent
  // changing width): a resize keeps a glide in progress instead of cutting it.
  React.useLayoutEffect(() => {
    const element = content.current;
    if (!element) return;
    placeUnderline(false);
    measureOverflow();
    revealActive(false);
    latest.current.ready = true;
    const observer = new ResizeObserver(() => {
      placeUnderline(left.isAnimating());
      measureOverflow();
    });
    observer.observe(element);
    if (scroller.current) observer.observe(scroller.current);
    return () => observer.disconnect();
  }, [placeUnderline, measureOverflow, revealActive, left]);

  React.useLayoutEffect(() => {
    if (!latest.current.ready) return;
    placeUnderline(true);
    revealActive(true);
  }, [tabs.value, placeUnderline, revealActive]);

  const list = React.useMemo<ListContextValue>(
    () => ({
      hover(tab) {
        const calm = latest.current.reduceMotion;
        // Appearing, the pill starts under the tab; already shown, it glides there.
        if (pillOpacity.get() < 0.05 || calm) {
          pillX.jump(tab.offsetLeft);
          pillWidth.jump(tab.offsetWidth);
        } else {
          animate(pillX, tab.offsetLeft, GLIDE);
          animate(pillWidth, tab.offsetWidth, GLIDE);
        }
        animate(pillOpacity, 1, calm ? { duration: 0 } : FADE);
      },
      press(tab, pressed, touch) {
        const calm = latest.current.reduceMotion;
        if (pressed) {
          if (touch) this.hover(tab);
          animate(pillScale, 0.95, calm ? { duration: 0 } : PRESS);
          return;
        }
        animate(pillScale, 1, calm ? { duration: 0 } : RELEASE);
        if (touch) animate(pillOpacity, 0, calm ? { duration: 0 } : FADE);
      },
    }),
    [pillX, pillWidth, pillOpacity, pillScale],
  );

  const width = useTransform(() => right.get() - left.get());
  const fade = `${SCROLL_MARGIN}px`;

  return (
    <ListContext.Provider value={list}>
      <div
        data-slot="tabs-list"
        className={cn("relative min-w-0 shadow-[inset_0_-1px_0_var(--consort-border)]", className)}
      >
        <div
          ref={scroller}
          role="tablist"
          aria-orientation="horizontal"
          className={cn(
            "overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
            // The row overhangs the baseline by a tab's padding on each side, so the labels, the
            // underline and the baseline line up with the content below; only the hover pill of
            // the first and last tabs reaches past it.
            "-mx-3",
          )}
          style={{
            maskImage: scrollFadeMask(
              "x",
              overflow.start ? fade : "0px",
              overflow.end ? fade : "0px",
            ),
          }}
          onScroll={measureOverflow}
          onPointerLeave={() =>
            animate(pillOpacity, 0, latest.current.reduceMotion ? { duration: 0 } : FADE)
          }
          {...props}
        >
          <div ref={content} className="relative flex w-max min-w-full">
            <motion.span
              aria-hidden
              style={{ x: pillX, width: pillWidth, opacity: pillOpacity, scale: pillScale }}
              className="pointer-events-none absolute top-1 bottom-1.5 left-0 rounded-consort-md bg-consort-bg-muted"
            />
            {children}
            <motion.span
              aria-hidden
              style={{ x: left, width, opacity: underlineOpacity }}
              className="pointer-events-none absolute bottom-0 left-0 h-0.5 rounded-full bg-consort-fg"
            />
          </div>
        </div>
      </div>
    </ListContext.Provider>
  );
}

export interface TabsTriggerProps extends Omit<React.ComponentProps<"button">, "value"> {
  /** The value this tab selects, matching a `TabsContent`. */
  value: string;
}

export function TabsTrigger({
  value,
  disabled,
  className,
  children,
  onClick,
  onKeyDown,
  onPointerDown,
  onPointerEnter,
  ...props
}: TabsTriggerProps) {
  const tabs = useTabs("TabsTrigger");
  const list = React.useContext(ListContext);
  const selected = tabs.value === value;

  return (
    <button
      type="button"
      role="tab"
      id={`${tabs.baseId}-tab-${idPart(value)}`}
      aria-selected={selected}
      aria-controls={`${tabs.baseId}-panel-${idPart(value)}`}
      tabIndex={selected ? 0 : -1}
      disabled={disabled}
      data-value={value}
      data-state={selected ? "active" : "inactive"}
      className={cn(
        "group/tab relative isolate inline-flex h-10 shrink-0 cursor-consort-pointer items-center rounded-consort-md px-3 pb-0.5 text-sm whitespace-nowrap",
        "text-consort-fg-subtle transition-[color,outline-offset,outline-color] duration-200 ease-consort-out hover:text-consort-fg data-[state=active]:text-consort-fg",
        "disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:text-consort-fg-subtle",
        // The focus ring sits inside the tab, the list being a scroll box; it closes in as it appears.
        "outline-2 -outline-offset-6 outline-transparent focus-visible:-outline-offset-2 focus-visible:outline-consort-ring",
        className,
      )}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) tabs.select(value);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        // Arrows, Home and End move along the enabled tabs, wrapping, and select as they go.
        const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
        if (event.defaultPrevented || !keys.includes(event.key)) return;
        const all = Array.from(
          event.currentTarget
            .closest("[role=tablist]")
            ?.querySelectorAll<HTMLButtonElement>("[role=tab]:not(:disabled)") ?? [],
        );
        const index = all.indexOf(event.currentTarget);
        if (index === -1) return;
        event.preventDefault();
        const next =
          event.key === "Home"
            ? all[0]
            : event.key === "End"
              ? all[all.length - 1]
              : all[(index + (event.key === "ArrowRight" ? 1 : -1) + all.length) % all.length];
        next.focus();
        if (next.dataset.value) tabs.select(next.dataset.value);
      }}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (disabled || event.button !== 0 || !list) return;
        const tab = event.currentTarget;
        const touch = event.pointerType !== "mouse";
        list.press(tab, true, touch);
        const up = () => {
          list.press(tab, false, touch);
          window.removeEventListener("pointerup", up);
          window.removeEventListener("pointercancel", up);
        };
        window.addEventListener("pointerup", up);
        window.addEventListener("pointercancel", up);
      }}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        if (event.pointerType === "mouse" && !disabled) list?.hover(event.currentTarget);
      }}
      {...props}
    >
      {/* Pixels light up in the hover pill's shape: inset like it, above the underline. */}
      <PixelGlow strength={0.11} className="top-1 h-[calc(100%-0.625rem)] rounded-consort-md" />
      {/* The active label is a weight heavier. An invisible copy, already at that weight,
       * holds the width, so neither this tab nor its neighbours ever shift. */}
      <span className="inline-grid">
        <span
          aria-hidden
          className="invisible col-start-1 row-start-1 inline-flex items-center gap-1.5 font-medium"
        >
          {children}
        </span>
        <span
          className={cn(
            "col-start-1 row-start-1 inline-flex items-center justify-center gap-1.5 font-normal",
            "transition-[font-weight] duration-200 ease-consort-out motion-reduce:transition-none group-data-[state=active]/tab:font-medium",
          )}
        >
          {children}
        </span>
      </span>
    </button>
  );
}

export interface TabsContentProps extends Omit<
  React.ComponentProps<"div">,
  // Names Motion uses for its own events: the panel is a motion element.
  | "onAnimationStart"
  | "onAnimationEnd"
  | "onAnimationIteration"
  | "onDrag"
  | "onDragStart"
  | "onDragEnd"
> {
  /** The tab value this panel belongs to. */
  value: string;
}

/**
 * A panel, rendered only while its tab is active. Leaving, it is lifted out of the flow so the
 * next one takes its place at once, and goes with Consort's reveal in reverse.
 */
export function TabsContent({ value, ...props }: TabsContentProps) {
  const tabs = useTabs("TabsContent");
  return (
    <AnimatePresence mode="popLayout">
      {tabs.value === value && <Panel key={value} value={value} tabs={tabs} {...props} />}
    </AnimatePresence>
  );
}

function Panel({
  ref,
  value,
  tabs,
  className,
  children,
  style,
  ...props
}: TabsContentProps & { tabs: TabsContextValue }) {
  // Only a panel that replaces another animates in: the first one is simply there.
  const [entering] = React.useState(() => tabs.changed.current && !tabs.reduceMotion);
  const [settled, setSettled] = React.useState(!entering);
  const [from] = React.useState(() => ({
    ...reveal.hidden,
    height: tabs.panelHeight.current || "auto",
  }));

  return (
    <motion.div
      // AnimatePresence measures the panel through this ref as it leaves.
      ref={ref}
      role="tabpanel"
      id={`${tabs.baseId}-panel-${idPart(value)}`}
      aria-labelledby={`${tabs.baseId}-tab-${idPart(value)}`}
      tabIndex={0}
      data-slot="tabs-content"
      initial={entering ? from : false}
      animate={{ ...reveal.shown, height: "auto" }}
      exit={
        tabs.reduceMotion
          ? { opacity: 0, transition: { duration: 0 } }
          : { ...reveal.gone, transition: REVEAL.exit }
      }
      transition={REVEAL.enter}
      onAnimationComplete={() => setSettled(true)}
      style={{ ...style, overflow: settled ? undefined : "hidden" }}
      className={cn(
        "rounded-consort-sm outline-2 outline-offset-4 outline-transparent focus-visible:outline-offset-2 focus-visible:outline-consort-ring",
        "transition-[outline-offset,outline-color] duration-200 ease-consort-out",
        className,
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
}
