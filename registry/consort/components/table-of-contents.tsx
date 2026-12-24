"use client";

import * as React from "react";
import { animate, motion, useMotionValue, useReducedMotion, type Transition } from "motion/react";
import { cn } from "@/lib/utils";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

export interface TableOfContentsItem {
  /** The `id` of the heading, or the section, it leads to. */
  id: string;
  /** Its words, as in the heading. */
  label: string;
  /** 2 for a section, 3 for a part of one: a shorter bar, an indented line. */
  level?: 2 | 3;
}

export interface TableOfContentsProps extends Omit<React.ComponentProps<"nav">, "children"> {
  items: TableOfContentsItem[];
  /** The words at the top of the panel, which also name the list for assistive tech. */
  label?: string;
}

/** How far below the top of the view a heading is read as the one being read, in px. */
const READING_LINE = 96;

/**
 * The wait of the bar that grows, in ms: one frame. The bar that shrinks leaves at once and the
 * one that grows follows, so a change of section reads as a relay, not as two bars at once.
 */
const RELAY = 17;

/** What every link of the panel shares: a row, with pixels under the pointer, and its focus ring. */
const ROW = cn(
  "relative isolate flex items-start rounded-consort-md leading-5 text-pretty",
  "transition-colors duration-150 ease-consort-out",
  "outline-2 -outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
);

/** The nearest ancestor that scrolls, or the page. */
function scroller(element: Element | null): HTMLElement | null {
  for (let node = element?.parentElement; node; node = node.parentElement) {
    if (node === document.body || node === document.documentElement) return null;
    const { overflowY } = getComputedStyle(node);
    if (/(auto|scroll)/.test(overflowY) && node.scrollHeight > node.clientHeight) return node;
  }
  return null;
}

/**
 * A section's bar: a short grey dash, a part of a section's shorter still, and the one being read
 * long and dark. The same in the column and in the panel.
 */
function Bar({ current, level }: { current: boolean; level?: 2 | 3 }) {
  return (
    <span
      aria-hidden
      style={current ? { transitionDelay: `${RELAY}ms` } : undefined}
      className={cn(
        "block h-0.5 rounded-full transition-[width,background-color] duration-200 ease-consort-in-out",
        current ? "w-6 bg-consort-fg" : cn("bg-consort-fg-subtle", level === 3 ? "w-2" : "w-3"),
      )}
    />
  );
}

/** The ground that follows the pointer from row to row, on the Navigation Menu's spring. */
const GLIDE: Transition = { type: "spring", bounce: 0, duration: 0.3 };
const FADE: Transition = { duration: 0.15 };

interface PanelProps {
  label: string;
  sections: { item: TableOfContentsItem; parts: TableOfContentsItem[] }[];
  active: string | undefined;
  onJump: (event: React.MouseEvent<HTMLAnchorElement>, id: string) => void;
}

/**
 * The panel, over the bars: it comes out of them. Transparent and let through at rest; open
 * while the pointer is on the column or a link has the focus. It comes in with Consort's reveal,
 * sideways, away from the edge it hangs from. A ground glides under the row the pointer or the
 * focus is on, with pixels lit around the cursor.
 */
function Panel({ label, sections, active, onJump }: PanelProps) {
  const list = React.useRef<HTMLOListElement>(null);
  const reduceMotion = useReducedMotion() ?? false;
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const width = useMotionValue(0);
  const height = useMotionValue(0);
  const opacity = useMotionValue(0);

  function ground(row: HTMLElement) {
    const box = list.current?.getBoundingClientRect();
    if (!box) return;
    const rect = row.getBoundingClientRect();
    const to = { x: rect.left - box.left, y: rect.top - box.top, w: rect.width, h: rect.height };
    // Appearing, the ground starts under the row; already shown, it glides there.
    if (opacity.get() < 0.05 || reduceMotion) {
      x.jump(to.x);
      y.jump(to.y);
      width.jump(to.w);
      height.jump(to.h);
    } else {
      animate(x, to.x, GLIDE);
      animate(y, to.y, GLIDE);
      animate(width, to.w, GLIDE);
      animate(height, to.h, GLIDE);
    }
    animate(opacity, 1, reduceMotion ? { duration: 0 } : FADE);
  }

  function leave() {
    animate(opacity, 0, reduceMotion ? { duration: 0 } : FADE);
  }

  const row = (event: React.SyntheticEvent) =>
    (event.target as HTMLElement).closest<HTMLElement>("[data-toc-row]");

  return (
    <div
      className={cn(
        "absolute -start-3 top-0 z-(--consort-z-overlay,50) flex w-max max-w-72 flex-col gap-1 rounded-consort-lg bg-consort-bg-raised p-1.5",
        "shadow-[0_0_0_1px_var(--consort-border),var(--consort-shadow-md)]",
        "pointer-events-none -translate-x-2 opacity-0 blur-[4px] rtl:translate-x-2",
        "transition-[opacity,translate,filter] duration-150 ease-[cubic-bezier(0.4,0,1,1)]",
        "group-focus-within/toc:pointer-events-auto group-focus-within/toc:translate-x-0 group-focus-within/toc:opacity-100 group-focus-within/toc:blur-none",
        "group-hover/toc:pointer-events-auto group-hover/toc:translate-x-0 group-hover/toc:opacity-100 group-hover/toc:blur-none",
        "group-focus-within/toc:duration-[450ms] group-focus-within/toc:ease-[cubic-bezier(0.22,1,0.36,1)]",
        "group-hover/toc:duration-[450ms] group-hover/toc:ease-[cubic-bezier(0.22,1,0.36,1)]",
        "motion-reduce:translate-x-0 motion-reduce:blur-none",
      )}
    >
      <p
        aria-hidden
        className="px-1.5 pt-1 pb-0.5 font-consort-accent text-xs text-consort-fg-subtle"
      >
        {label}
      </p>
      <ol
        ref={list}
        className="relative isolate flex flex-col"
        onPointerOver={(event) => {
          const target = row(event);
          if (target && event.pointerType === "mouse") ground(target);
        }}
        onPointerLeave={leave}
        onFocus={(event) => {
          const target = row(event);
          if (target?.matches(":focus-visible")) ground(target);
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) leave();
        }}
      >
        <motion.li
          aria-hidden
          role="presentation"
          style={{ x, y, width, height, opacity }}
          className="pointer-events-none absolute top-0 left-0 -z-10 rounded-consort-md bg-consort-bg-muted"
        />
        {sections.map(({ item, parts }) => {
          const current = item.id === active;
          // One of its parts is being read: the section is on the way, a shade darker.
          const reading = parts.some((part) => part.id === active);
          return (
            <li key={item.id}>
              <a
                data-toc-row=""
                href={`#${item.id}`}
                aria-current={current ? "location" : undefined}
                onClick={(event) => onJump(event, item.id)}
                className={cn(
                  ROW,
                  "gap-3 py-1 ps-1.5 pe-3 text-sm",
                  current || reading
                    ? "text-consort-fg"
                    : "text-consort-fg-muted hover:text-consort-fg",
                  current && "font-medium",
                )}
              >
                <PixelGlow strength={0.11} />
                {/* The bar's cell: the height of a line, so each bar stands before its words. */}
                <span className="flex h-5 w-6 shrink-0 items-center">
                  <Bar current={current} />
                </span>
                <span>{item.label}</span>
              </a>
              {parts.length > 0 && (
                // Its parts, close under it: each steps in by one bar's step, its bar shorter
                // and its words smaller, as the column draws them. No lines: the step is enough.
                <ol className="mb-1 flex flex-col">
                  {parts.map((part) => {
                    const partCurrent = part.id === active;
                    return (
                      <li key={part.id}>
                        <a
                          data-toc-row=""
                          href={`#${part.id}`}
                          aria-current={partCurrent ? "location" : undefined}
                          onClick={(event) => onJump(event, part.id)}
                          className={cn(
                            ROW,
                            "gap-2 py-0.5 ps-1.5 pe-3 text-[13px]",
                            partCurrent
                              ? "font-medium text-consort-fg"
                              : "text-consort-fg-muted hover:text-consort-fg",
                          )}
                        >
                          <PixelGlow strength={0.11} />
                          {/* The bar's cell, a step in: 12 px, then room for the long bar. */}
                          <span className="flex h-5 w-10 shrink-0 items-center ps-3">
                            <Bar current={partCurrent} level={3} />
                          </span>
                          <span>{part.label}</span>
                        </a>
                      </li>
                    );
                  })}
                </ol>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/**
 * The sections of a long page, at its side, as a column of small bars: one per section, the one
 * being read long and dark, following the reading. Hovered, or reached with the keyboard, the
 * bars open into a panel of the sections by name, each with its parts a step in under it;
 * a press on one scrolls smoothly to it and puts the focus on its heading.
 *
 * The bars are a drawing, hidden from assistive tech. The links are in the panel, which is only
 * transparent at rest, never removed: screen readers read the list, and `Tab` reaches its first
 * link, which opens it. Under the pointer, a ground glides from row to row, with pixels lit
 * around the cursor.
 */
export function TableOfContents({
  items,
  label = "On this page",
  className,
  ...props
}: TableOfContentsProps) {
  const [active, setActive] = React.useState(items[0]?.id);
  const jumping = React.useRef(false);

  // The sections, each with the parts that follow it.
  const sections = React.useMemo(() => {
    const groups: { item: TableOfContentsItem; parts: TableOfContentsItem[] }[] = [];
    for (const item of items) {
      const last = groups[groups.length - 1];
      if (item.level === 3 && last) last.parts.push(item);
      else groups.push({ item, parts: [] });
    }
    return groups;
  }, [items]);

  // Follow the reading: the last heading above the reading line is the one being read, and the
  // last one of all once the page can't scroll further.
  React.useEffect(() => {
    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((element): element is HTMLElement => element !== null);
    if (headings.length === 0) return;
    const box = scroller(headings[0]);
    const target: HTMLElement | Window = box ?? window;
    let frame = 0;

    const update = () => {
      frame = 0;
      if (jumping.current) return;
      const top = box ? box.getBoundingClientRect().top : 0;
      const atEnd = box
        ? box.scrollTop + box.clientHeight >= box.scrollHeight - 2
        : window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      let current = headings[0];
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top - top <= READING_LINE) current = heading;
      }
      setActive(atEnd ? headings[headings.length - 1].id : current.id);
    };
    const onScroll = () => {
      if (frame === 0) frame = requestAnimationFrame(update);
    };
    const onScrollEnd = () => {
      jumping.current = false;
      onScroll();
    };

    update();
    target.addEventListener("scroll", onScroll, { passive: true });
    target.addEventListener("scrollend", onScrollEnd);
    window.addEventListener("resize", onScroll);
    return () => {
      target.removeEventListener("scroll", onScroll);
      target.removeEventListener("scrollend", onScrollEnd);
      window.removeEventListener("resize", onScroll);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
  }, [items]);

  function jump(event: React.MouseEvent<HTMLAnchorElement>, id: string) {
    const heading = document.getElementById(id);
    if (!heading || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // The bars go straight to the section, not through every one on the way.
    jumping.current = !still;
    setActive(id);
    heading.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", `#${id}`);
    if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
    heading.focus({ preventScroll: true });
    // No `scrollend` if it was already there, or in a browser without it.
    window.setTimeout(() => {
      jumping.current = false;
    }, 1000);
  }

  return (
    <nav
      data-slot="table-of-contents"
      aria-label={label}
      className={cn("group/toc relative w-fit", className)}
      {...props}
    >
      {/*
        The bars: a drawing, and what the pointer rests on to open the panel. A part's bar steps
        in, as in the panel; the column is as wide as a part's long bar, so it never moves.
      */}
      <div
        aria-hidden
        className={cn(
          "flex flex-col gap-2 py-2 pe-6",
          items.some((item) => item.level === 3) && "w-15",
        )}
      >
        {items.map((item) => (
          <span key={item.id} className={cn(item.level === 3 && "ps-3")}>
            <Bar current={item.id === active} level={item.level} />
          </span>
        ))}
      </div>

      <Panel label={label} sections={sections} active={active} onJump={jump} />
    </nav>
  );
}
