"use client";

import * as React from "react";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "@neume-icons/react";
import { animate, motion, useMotionValue, useReducedMotion, type Transition } from "motion/react";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/registry/consort/components/scroll-area";
import { Button } from "@/registry/consort/ui/button";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

/** The hover band gliding from row to row, and fading in or out: the Tabs' pill, sideways. */
const GLIDE: Transition = { type: "spring", bounce: 0, duration: 0.3 };
const FADE: Transition = { duration: 0.15 };

export interface TableProps extends React.ComponentProps<"table"> {
  /** Classes for the frame around the table, which scrolls sideways when the table is wider. */
  containerClassName?: string;
}

/**
 * Rows of data in columns. A band follows the pointer from row to row, gliding between them, and
 * lights pixels around the cursor within the row. Wider than its place, the table scrolls
 * sideways in a Scroll Area, with Consort's thin scrollbars and fades at the edges.
 *
 * Build it from its parts, as an HTML table: `TableHeader` and `TableHead` for the columns,
 * `TableBody`, `TableRow` and `TableCell` for the data, `TableFooter` for totals and
 * `TableCaption` to say what it holds.
 */
export function Table({ className, containerClassName, ...props }: TableProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const top = useMotionValue(0);
  const height = useMotionValue(0);
  const opacity = useMotionValue(0);
  const row = React.useRef<HTMLTableRowElement | null>(null);

  const show = (next: HTMLTableRowElement | null) => {
    const element = frame.current;
    if (!element || next === row.current) return;
    row.current = next;
    // The pixels light the row under the pointer only.
    if (!next) {
      element.style.setProperty("--row-height", "0px");
      animate(opacity, 0, reduceMotion ? { duration: 0 } : FADE);
      return;
    }
    const y = next.getBoundingClientRect().top - element.getBoundingClientRect().top;
    const h = next.offsetHeight;
    element.style.setProperty("--row-top", `${y}px`);
    element.style.setProperty("--row-height", `${h}px`);
    // Appearing, the band starts under the row; already shown, it glides there.
    if (opacity.get() < 0.05 || reduceMotion) {
      top.jump(y);
      height.jump(h);
    } else {
      animate(top, y, GLIDE);
      animate(height, h, GLIDE);
    }
    animate(opacity, 1, reduceMotion ? { duration: 0 } : FADE);
  };

  return (
    <ScrollArea
      data-slot="table-container"
      focusable={false}
      className={cn("w-full", containerClassName)}
    >
      <div
        ref={frame}
        className="relative isolate w-max min-w-full"
        onPointerMove={(event) => {
          const target = (event.target as Element).closest("tr");
          // Body rows only: not the header, not the totals.
          show(target?.parentElement?.dataset.slot === "table-body" ? target : null);
        }}
        onPointerLeave={() => show(null)}
      >
        <motion.div
          aria-hidden
          data-slot="table-hover"
          style={{ y: top, height, opacity }}
          className="pointer-events-none absolute inset-x-0 top-0 -z-20 rounded-consort-md bg-consort-bg-muted"
        />
        <PixelGlow
          strength={0.11}
          className="rounded-consort-md [clip-path:inset(var(--row-top,0px)_0_calc(100%-var(--row-top,0px)-var(--row-height,0px))_0_round_var(--consort-radius-md))]"
        />
        <table
          data-slot="table"
          // Separate borders, none between cells: the only model where cells can round their corners.
          className={cn(
            "w-full caption-bottom border-separate border-spacing-0 text-sm",
            className,
          )}
          {...props}
        />
      </div>
    </ScrollArea>
  );
}

/** The row of column names, above the data. */
export function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead data-slot="table-header" className={cn(className)} {...props} />;
}

/** The rows of data, with no lines between them. Its rows take the hover band. */
export function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return <tbody data-slot="table-body" className={cn(className)} {...props} />;
}

/** Rows under the data, for totals, in the label's weight. */
export function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        // A line over the totals; a row group can't draw one in this border model, its cells do.
        "font-medium text-consort-fg [&>tr:first-child>td]:border-t [&>tr:first-child>td]:border-consort-border",
        className,
      )}
      {...props}
    />
  );
}

export interface TableRowProps extends React.ComponentProps<"tr"> {
  /**
   * Marks the row as chosen, as its checkbox does: it keeps a tint. Chosen rows that follow each
   * other join into one rounded block.
   */
  selected?: boolean;
}

/** One row. Chosen, it takes a tint, joined with the chosen rows next to it. */
export function TableRow({ className, selected, ...props }: TableRowProps) {
  return (
    <tr
      data-slot="table-row"
      data-selected={selected ? "" : undefined}
      className={cn(
        // The tint is on the cells, which can round their corners where a row can't; see-through,
        // so the hover band and its pixels show under it.
        "data-selected:*:bg-consort-fg/5",
        // A run of chosen rows is one block: rounded above its first row, below its last.
        "[&[data-selected]:not([data-selected]+tr)>:first-child]:rounded-tl-consort-md",
        "[&[data-selected]:not([data-selected]+tr)>:last-child]:rounded-tr-consort-md",
        "[&[data-selected]:not(:has(+tr[data-selected]))>:first-child]:rounded-bl-consort-md",
        "[&[data-selected]:not(:has(+tr[data-selected]))>:last-child]:rounded-br-consort-md",
        className,
      )}
      {...props}
    />
  );
}

export type SortDirection = "ascending" | "descending" | "none";

/**
 * The order a column takes on its next press: ascending, then descending, then back to none, the
 * rows' own order. Pass the column's current `sort`; a column another one led starts ascending.
 */
export function nextSort(sort: SortDirection = "none"): SortDirection {
  return sort === "none" ? "ascending" : sort === "ascending" ? "descending" : "none";
}

export interface TableHeadProps extends React.ComponentProps<"th"> {
  /** For a column of numbers: aligned to the end, its figures all one width. */
  numeric?: boolean;
  /**
   * How the column is sorted, for a column that can be: `ascending`, `descending`, or `none`
   * while it doesn't lead. With `onSort`, its name becomes a button.
   */
  sort?: SortDirection;
  /**
   * Called when the column's name is pressed. Move it to its next order with `nextSort`:
   * ascending, descending, then none, which gives the rows back their own order.
   */
  onSort?: () => void;
}

const SORT_ICONS: Record<SortDirection, React.ReactElement> = {
  ascending: <ArrowUp />,
  descending: <ArrowDown />,
  none: <ChevronsUpDown />,
};

/**
 * A column's name. With `onSort`, a quiet button that sorts by it, with an arrow for the order;
 * the column tells assistive tech how it is sorted.
 */
export function TableHead({
  className,
  numeric,
  sort,
  onSort,
  children,
  ...props
}: TableHeadProps) {
  return (
    <th
      data-slot="table-head"
      scope="col"
      aria-sort={onSort ? (sort ?? "none") : undefined}
      className={cn(
        "h-10 px-3 text-left align-middle text-xs font-medium whitespace-nowrap text-consort-fg-muted first:ps-4 last:pe-4",
        "border-b border-consort-border",
        numeric && "text-right",
        className,
      )}
      {...props}
    >
      {onSort ? (
        <Button
          variant="ghost"
          size="sm"
          iconEnd={SORT_ICONS[sort ?? "none"]}
          onClick={onSort}
          // The name stays where an unsorted one would be: the button's padding hangs outside.
          className={cn(
            "h-7 gap-1 px-2 text-xs text-inherit",
            numeric ? "-me-2" : "-ms-2",
            sort && sort !== "none" && "text-consort-fg",
            // The arrows of an unsorted column whisper.
            "[&_svg]:transition-opacity",
            (!sort || sort === "none") && "[&_svg]:opacity-50",
          )}
        >
          {children}
        </Button>
      ) : (
        children
      )}
    </th>
  );
}

export interface TableCellProps extends React.ComponentProps<"td"> {
  /** For a number: aligned to the end, in the pixel accent, its figures all one width. */
  numeric?: boolean;
}

/** One value. On one line: a table wider than its place scrolls sideways. */
export function TableCell({ className, numeric, ...props }: TableCellProps) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "h-11 px-3 align-middle whitespace-nowrap text-consort-fg first:ps-4 last:pe-4",
        numeric && "text-right font-consort-accent tabular-nums",
        className,
      )}
      {...props}
    />
  );
}

/**
 * What the table holds, in a sentence under it, lined up with the first column. Assistive tech
 * reads it as the table's name. It stays in place while a wide table scrolls sideways.
 */
export function TableCaption({ className, children, ...props }: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("mt-3 text-left text-xs text-consort-fg-muted", className)}
      {...props}
    >
      {/* A caption can't stick, but what it holds can: it keeps to the frame's start. */}
      <span className="sticky start-4 inline-block">{children}</span>
    </caption>
  );
}
