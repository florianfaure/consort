"use client";

import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { ChevronRight, MoreHorizontal } from "@neume-icons/react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLinkItem,
  DropdownMenuTrigger,
} from "@/registry/consort/components/dropdown-menu";
import { Button } from "@/registry/consort/ui/button";

/** The space between an item and a separator, in px: `gap-1.5`. */
const GAP = 6;

export type BreadcrumbProps = React.ComponentProps<"nav">;

/**
 * Where a page sits: the pages above it, each a link, then the page itself. Give it the levels in
 * order, `BreadcrumbLink` for each page above and `BreadcrumbPage` last; the separators come on
 * their own.
 *
 * When the path doesn't fit on one line, the levels after the first fold into an ellipsis, as few
 * as it takes, starting with the oldest: the first page and the nearest ones stay in sight. The
 * ellipsis opens a menu of the pages it holds.
 */
export function Breadcrumb({
  className,
  children,
  "aria-label": ariaLabel = "Breadcrumb",
  ...props
}: BreadcrumbProps) {
  const levels = React.Children.toArray(children).filter(React.isValidElement);
  const nav = React.useRef<HTMLElement>(null);
  const measure = React.useRef<HTMLOListElement>(null);
  // How many levels, after the first, fold into the ellipsis.
  const [folded, setFolded] = React.useState(0);

  // Every level is laid out once, out of sight, to know its width; the row folds just enough of
  // them to fit the space it has, again whenever that space or the levels change.
  React.useLayoutEffect(() => {
    const element = nav.current;
    const row = measure.current;
    if (!element || !row) return;
    const fit = () => {
      const widths = Array.from(
        row.querySelectorAll<HTMLElement>("[data-measure=level]"),
        (level) => level.offsetWidth,
      );
      const separator =
        row.querySelector<HTMLElement>("[data-measure=separator]")?.offsetWidth ?? 0;
      const ellipsis = row.querySelector<HTMLElement>("[data-measure=ellipsis]")?.offsetWidth ?? 0;
      const space = element.clientWidth;
      const count = widths.length;
      const widthWith = (fold: number) => {
        const shown = widths.filter((_, index) => index === 0 || index > fold);
        const parts = shown.length + (fold > 0 ? 1 : 0);
        const total = shown.reduce((sum, width) => sum + width, 0) + (fold > 0 ? ellipsis : 0);
        return total + (parts - 1) * (separator + GAP * 2);
      };
      let fold = 0;
      // The first page and the current one always show: at most, everything between folds.
      while (fold < count - 2 && widthWith(fold) > space) fold += 1;
      setFolded(fold);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(element);
    observer.observe(row);
    return () => observer.disconnect();
  }, [levels.length]);

  const hidden = levels.slice(1, 1 + folded);
  const shown: React.ReactNode[] = [];
  levels.forEach((level, index) => {
    if (index > 0 && index <= folded) {
      if (index === 1) shown.push(<Ellipsis key="ellipsis" levels={hidden} />);
      return;
    }
    shown.push(level);
  });

  return (
    <nav
      ref={nav}
      data-slot="breadcrumb"
      aria-label={ariaLabel}
      className={cn("relative min-w-0", className)}
      {...props}
    >
      <ol className="flex min-w-0 items-center gap-1.5 text-sm">
        {shown.map((level, index) => (
          <React.Fragment key={React.isValidElement(level) ? (level.key ?? index) : index}>
            {index > 0 && <Separator />}
            <li
              className={cn(
                "inline-flex min-w-0 items-center",
                // The current page gives way last: past that, its name is cut short.
                index === shown.length - 1 ? "shrink" : "shrink-0",
              )}
            >
              {level}
            </li>
          </React.Fragment>
        ))}
      </ol>
      {/* The same row, every level unfolded, laid out out of sight to be measured. */}
      <ol
        ref={measure}
        aria-hidden
        inert
        className="pointer-events-none invisible absolute top-0 left-0 flex w-max items-center gap-1.5 text-sm"
      >
        {levels.map((level, index) => (
          <li key={index} data-measure="level" className="inline-flex items-center">
            {level}
          </li>
        ))}
        <li data-measure="separator" className="inline-flex">
          <ChevronRight size={12} aria-hidden className="size-3" />
        </li>
        <li data-measure="ellipsis" className="inline-flex">
          <span className="inline-flex w-8" />
        </li>
      </ol>
    </nav>
  );
}

function Separator() {
  return (
    <li role="presentation" aria-hidden className="inline-flex shrink-0 text-consort-fg-subtle">
      <ChevronRight size={12} className="size-3 rtl:-scale-x-100" />
    </li>
  );
}

/**
 * The folded levels: a small ghost Button, square like any lone icon, that opens a menu of their
 * pages, in order. It sits on the line without making it taller, so folding never moves the row.
 */
function Ellipsis({ levels }: { levels: React.ReactElement[] }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="sm"
            icon={<MoreHorizontal />}
            label={`Show ${levels.length} more ${levels.length === 1 ? "page" : "pages"}`}
            // Named on its own and opening a menu at once: a tooltip would only cover it.
            tooltip={false}
            className="-my-1.5 text-consort-fg-muted hover:text-consort-fg data-popup-open:text-consort-fg"
          />
        }
      />
      <DropdownMenuContent align="start">
        {levels.map((level, index) => {
          const { children, href, render } = level.props as BreadcrumbLinkProps;
          return (
            <DropdownMenuLinkItem
              key={index}
              href={href}
              render={render as React.ReactElement | undefined}
            >
              {children}
            </DropdownMenuLinkItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export type BreadcrumbLinkProps = useRender.ComponentProps<"a">;

/**
 * A page above the current one. An `<a>`: pass your router's link with `render`, such as
 * `render={<NextLink href="/docs" />}`. Folded into the ellipsis, it becomes an item of its menu.
 */
export function BreadcrumbLink({ render, className, ...props }: BreadcrumbLinkProps) {
  return useRender({
    render,
    defaultTagName: "a",
    props: mergeProps<"a">(
      {
        ...{ "data-slot": "breadcrumb-link" },
        className: cn(
          "cursor-consort-pointer rounded-consort-sm whitespace-nowrap text-consort-fg-muted",
          "transition-colors duration-150 ease-consort-out hover:text-consort-fg",
          "outline-2 outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
          className,
        ),
      },
      props,
    ),
  });
}

export type BreadcrumbPageProps = React.ComponentProps<"span">;

/** The page people are on: last, in the text's full colour, and cut short if it must. */
export function BreadcrumbPage({ className, ...props }: BreadcrumbPageProps) {
  return (
    <span
      data-slot="breadcrumb-page"
      aria-current="page"
      className={cn("min-w-0 truncate font-medium text-consort-fg", className)}
      {...props}
    />
  );
}
