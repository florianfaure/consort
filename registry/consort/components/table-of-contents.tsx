"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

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

/** What every link of the panel shares: a row that tints under the pointer, and its focus ring. */
const ROW = cn(
  "flex items-start rounded-consort-md leading-5 text-pretty",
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

/**
 * The sections of a long page, at its side, as a column of small bars: one per section, the one
 * being read long and dark, following the reading. Hovered, or reached with the keyboard, the
 * bars open into a panel of the sections by name, each with its parts hanging from it on a
 * thread; a press on one scrolls smoothly to it and puts the focus on its heading.
 *
 * The bars are a drawing, hidden from assistive tech. The links are in the panel, which is only
 * transparent at rest, never removed: screen readers read the list, and `Tab` reaches its first
 * link, which opens it. Its rows are links in a list, not pressable surfaces: they tint under the
 * pointer, without the pixel glow, as the docs' navigation does.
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
      {/* The bars: a drawing, and what the pointer rests on to open the panel. */}
      <div aria-hidden className="flex flex-col gap-2 py-2 pe-6">
        {items.map((item) => (
          <Bar key={item.id} current={item.id === active} level={item.level} />
        ))}
      </div>

      {/*
        The panel, over the bars: it comes out of them. Transparent and let through at rest; open
        while the pointer is on the column or a link has the focus. It comes in with Consort's
        reveal, sideways, away from the edge it hangs from.
      */}
      <div
        className={cn(
          "absolute -start-3 top-0 z-50 flex w-max max-w-72 flex-col gap-1 rounded-consort-lg bg-consort-bg-raised p-1.5",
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
        <ol className="flex flex-col">
          {sections.map(({ item, parts }) => {
            const current = item.id === active;
            // One of its parts is being read: the section is on the way, a shade darker.
            const reading = parts.some((part) => part.id === active);
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  aria-current={current ? "location" : undefined}
                  onClick={(event) => jump(event, item.id)}
                  className={cn(
                    ROW,
                    "gap-3 py-1 ps-1.5 pe-3 text-sm",
                    current
                      ? "font-medium text-consort-fg"
                      : reading
                        ? "text-consort-fg hover:bg-consort-bg-muted"
                        : "text-consort-fg-muted hover:bg-consort-bg-muted hover:text-consort-fg",
                  )}
                >
                  {/* The bar's cell: the height of a line, so each bar stands before its words. */}
                  <span className="flex h-5 w-6 shrink-0 items-center">
                    <Bar current={current} />
                  </span>
                  <span>{item.label}</span>
                </a>
                {parts.length > 0 && (
                  // Its parts hang from it on a thread, under its words: 6 px of padding, the
                  // 24 px of the bar's cell and the 12 px gap, so the thread starts where they do.
                  <ol className="ms-[2.625rem] mb-1 flex flex-col border-s border-consort-border-strong">
                    {parts.map((part) => {
                      const partCurrent = part.id === active;
                      return (
                        <li key={part.id}>
                          <a
                            href={`#${part.id}`}
                            aria-current={partCurrent ? "location" : undefined}
                            onClick={(event) => jump(event, part.id)}
                            className={cn(
                              ROW,
                              "relative ms-1 py-0.5 ps-2 pe-3 text-[13px]",
                              // The part being read: a dark stroke on the thread, beside it.
                              "before:absolute before:inset-y-1 before:-start-[calc(0.25rem+1.5px)] before:w-0.5 before:rounded-full before:bg-consort-fg before:opacity-0 before:transition-opacity before:duration-200",
                              partCurrent
                                ? "font-medium text-consort-fg before:opacity-100"
                                : "text-consort-fg-muted hover:bg-consort-bg-muted hover:text-consort-fg",
                            )}
                          >
                            {part.label}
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
    </nav>
  );
}
