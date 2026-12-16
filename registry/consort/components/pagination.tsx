"use client";

import * as React from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  MoreHorizontal,
} from "@neume-icons/react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
  type Transition,
  type Variants,
} from "motion/react";
import { cn } from "@/lib/utils";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

/** The marker gliding to the current page: the Segmented Control's spring. */
const SPRING: Transition = { type: "spring", bounce: 0.2, duration: 0.45 };
/** A number rolling into its place: the Number Field's roll. */
const ROLL: Transition = { type: "spring", bounce: 0.25, duration: 0.4 };
const CALM: Transition = { duration: 0.12 };
const GLOW = 0.11;
/** How many pages a jump skips. */
const JUMP = 5;

/** Pages shown at once, ellipses included: the first, the last, and the current one with two neighbours. */
const SLOTS = 7;

/** A slot shows a page, or an ellipsis for the pages it skips. */
type Slot = number | "gap";

/**
 * The pages to show around `page`. Past seven pages it is always seven slots, so the row keeps
 * its width as you move through it: the first page, the last, the current one and its two
 * neighbours, with an ellipsis for each run of pages left out.
 */
function slotsFor(page: number, total: number): Slot[] {
  const pages = (from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, index) => from + index);
  if (total <= SLOTS) return pages(1, total);
  if (page <= 4) return [...pages(1, 5), "gap", total];
  if (page >= total - 3) return [1, "gap", ...pages(total - 4, total)];
  return [1, "gap", page - 1, page, page + 1, "gap", total];
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/** In from below as the number grows, out upwards; the other way as it shrinks. */
const ROLLING: Variants = {
  enter: (direction: number) => ({ y: `${direction * 100}%`, opacity: 0 }),
  shown: { y: "0%", opacity: 1 },
  gone: (direction: number) => ({ y: `${direction * -100}%`, opacity: 0 }),
};

type LinkProps = React.ComponentProps<"a"> & { href: string };

export interface PaginationProps extends Omit<React.ComponentProps<"nav">, "onChange"> {
  /** How many pages there are. */
  total: number;
  /** The current page, from 1, when you control it. */
  page?: number;
  /** The page shown first, when you don't. */
  defaultPage?: number;
  /** Called with the new page, from a number or the arrows. */
  onPageChange?: (page: number) => void;
  /** Turns the pages into links, each to the address this returns, such as `?page=3`. */
  getHref?: (page: number) => string;
  /** Renders each link with your router's, such as `(props) => <NextLink {...props} />`. */
  renderLink?: (props: LinkProps) => React.ReactElement;
}

/**
 * The pages of a long list, with the arrows to step through them. A marker glides to the current
 * page, and the number under it takes its colour exactly where it covers it. Past seven pages the
 * row keeps seven places: as you move through, the numbers roll into them, up as they grow and
 * down as they shrink, so the row never changes width. Each ellipsis turns into a double chevron
 * under the pointer or the focus, and jumps five pages.
 *
 * Buttons by default, calling `onPageChange`; links with `getHref`, for pages people can share.
 */
export function Pagination({
  total: totalProp,
  page: pageProp,
  defaultPage = 1,
  onPageChange,
  getHref,
  renderLink,
  className,
  "aria-label": ariaLabel = "Pagination",
  ...props
}: PaginationProps) {
  const total = Math.max(1, Math.floor(totalProp));
  const [uncontrolled, setUncontrolled] = React.useState(defaultPage);
  const page = clamp(pageProp ?? uncontrolled, 1, total);
  const reduceMotion = useReducedMotion() ?? false;
  const slots = slotsFor(page, total);

  const nav = React.useRef<HTMLElement>(null);
  const track = React.useRef<HTMLDivElement>(null);
  const refocus = React.useRef(false);

  const select = (next: number) => {
    const target = clamp(next, 1, total);
    if (target === page) return;
    // Focus was in the row: once the numbers have moved, it goes where the page now is.
    refocus.current = nav.current?.contains(document.activeElement) ?? false;
    if (pageProp === undefined) setUncontrolled(target);
    onPageChange?.(target);
  };

  // Which way each slot rolls: by its own number, or by the page for an ellipsis coming or going.
  // Worked out once per change of page, from the slots shown before it.
  const [rolls, setRolls] = React.useState({ page, total, directions: [] as number[] });
  if (rolls.page !== page || rolls.total !== total) {
    const before = slotsFor(rolls.page, rolls.total);
    setRolls({
      page,
      total,
      directions: slots.map((slot, index) => {
        const previous = before[index];
        if (typeof slot === "number" && typeof previous === "number") {
          return Math.sign(slot - previous);
        }
        return Math.sign(page - rolls.page);
      }),
    });
  }
  const directions = reduceMotion ? [] : rolls.directions;

  // The marker, measured on the current page.
  const x = useMotionValue(0);
  const width = useMotionValue(0);
  const [ready, setReady] = React.useState(false);
  const motionRef = React.useRef({ reduceMotion, ready: false });
  React.useLayoutEffect(() => {
    motionRef.current.reduceMotion = reduceMotion;
  });

  const place = React.useCallback(
    (animated: boolean) => {
      const current = track.current?.querySelector<HTMLElement>("[data-current]");
      if (!current) return;
      if (animated && !motionRef.current.reduceMotion) {
        animate(x, current.offsetLeft, SPRING);
        animate(width, current.offsetWidth, SPRING);
      } else {
        x.jump(current.offsetLeft);
        width.jump(current.offsetWidth);
      }
    },
    [x, width],
  );

  // First placement, then every resize: a font loading, a number gaining a digit.
  React.useLayoutEffect(() => {
    const element = track.current;
    if (!element) return;
    const observer = new ResizeObserver(() => {
      place(x.isAnimating());
      if (!motionRef.current.ready) {
        motionRef.current.ready = true;
        setReady(true);
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [place, x]);

  React.useLayoutEffect(() => {
    if (motionRef.current.ready) place(true);
    if (!refocus.current) return;
    refocus.current = false;
    const active = document.activeElement as HTMLElement | null;
    const lost =
      !active ||
      !nav.current?.contains(active) ||
      // A page clicked has moved away; an ellipsis still there keeps focus, for the next jump.
      (track.current?.contains(active) && !active.closest("[data-gap]")) ||
      active.matches(":disabled, [aria-disabled=true]");
    if (lost) track.current?.querySelector<HTMLElement>("[data-current] > *")?.focus();
  }, [page, total, place]);

  const mode = getHref ? "link" : "button";

  const choose = (next: number, event: React.MouseEvent) => {
    if (mode === "button") return select(next);
    // A modified click opens the page somewhere else: this one stays where it is.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    // The browser follows the link once this click is over, reading its address then: the numbers
    // move after, or the place clicked would already lead to its new page.
    window.setTimeout(() => select(next));
  };

  return (
    <nav
      ref={nav}
      data-slot="pagination"
      aria-label={ariaLabel}
      className={cn("flex items-center gap-1", className)}
      {...props}
    >
      <Arrow
        label="Previous page"
        disabled={page <= 1}
        href={page > 1 ? getHref?.(page - 1) : undefined}
        mode={mode}
        renderLink={renderLink}
        onClick={(event) => choose(page - 1, event)}
      >
        <ChevronLeft size={16} className="rtl:-scale-x-100" />
      </Arrow>
      <div ref={track} className="relative">
        <motion.span
          aria-hidden
          style={{ x, width, opacity: ready ? 1 : 0 }}
          className="pointer-events-none absolute top-0 left-0 h-8 rounded-consort-md bg-consort-bg-inverse"
        />
        <ul className="flex items-center gap-1">
          {slots.map((slot, index) => {
            const back = index < slots.indexOf(page);
            // Where the place leads: its page, or five pages away for an ellipsis.
            const target =
              slot === "gap" ? clamp(back ? page - JUMP : page + JUMP, 1, total) : slot;
            return (
              <Place
                key={index}
                slot={slot}
                back={back}
                target={target}
                current={slot === page}
                direction={directions[index] ?? 0}
                ready={ready}
                x={x}
                width={width}
                mode={mode}
                href={getHref?.(target)}
                renderLink={renderLink}
                onSelect={choose}
              />
            );
          })}
        </ul>
      </div>
      <Arrow
        label="Next page"
        disabled={page >= total}
        href={page < total ? getHref?.(page + 1) : undefined}
        mode={mode}
        renderLink={renderLink}
        onClick={(event) => choose(page + 1, event)}
      >
        <ChevronRight size={16} className="rtl:-scale-x-100" />
      </Arrow>
    </nav>
  );
}

/** Shared by the numbers and the arrows: a ghost square, tinted under the pointer. */
const ITEM = cn(
  "relative isolate inline-flex h-8 min-w-8 items-center justify-center overflow-hidden rounded-consort-md text-sm select-none",
  "outline-2 outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
  "[&_svg]:size-4 [&_svg]:shrink-0",
);

/** What a page or an arrow does under the pointer: a tint, and a press that sinks it. */
const PRESSABLE = cn(
  "cursor-consort-pointer text-consort-fg-muted transition-[color,scale] duration-150 ease-consort-out hover:text-consort-fg",
  "active:scale-[0.94] motion-reduce:active:scale-100",
  "before:pointer-events-none before:absolute before:inset-0 before:-z-20 before:rounded-[inherit] before:bg-current/6 before:content-['']",
  "before:opacity-0 before:transition-opacity before:duration-150 before:ease-consort-out hover:before:opacity-100",
);

type ElementProps = {
  mode: "button" | "link";
  href?: string;
  renderLink?: (props: LinkProps) => React.ReactElement;
  disabled?: boolean;
  className?: string;
  onClick?: (event: React.MouseEvent) => void;
  children: React.ReactNode;
} & Pick<React.AriaAttributes, "aria-label" | "aria-current">;

/** A button, or a link with `getHref`; a link without an address is a placeholder `<a>`. */
function Element({ mode, href, renderLink, disabled, children, ...props }: ElementProps) {
  if (mode === "button") {
    return (
      <button type="button" data-sound="tap" disabled={disabled} {...props}>
        {children}
      </button>
    );
  }
  if (href === undefined) {
    return (
      <a aria-disabled={disabled || undefined} {...props}>
        {children}
      </a>
    );
  }
  const link = { ...props, href, children };
  return renderLink ? renderLink(link) : <a {...link}>{children}</a>;
}

function Arrow({
  label,
  disabled,
  children,
  ...props
}: Omit<ElementProps, "aria-label"> & { label: string }) {
  return (
    <Element
      aria-label={label}
      disabled={disabled}
      className={cn(
        ITEM,
        "w-8",
        disabled ? "cursor-not-allowed text-consort-fg-subtle opacity-50" : PRESSABLE,
      )}
      {...props}
    >
      {!disabled && <PixelGlow strength={GLOW} />}
      {children}
    </Element>
  );
}

interface PlaceProps {
  slot: Slot;
  /** Before the current page: an ellipsis there jumps back. */
  back: boolean;
  /** The page it leads to: its own, or five pages away for an ellipsis. */
  target: number;
  current: boolean;
  direction: number;
  ready: boolean;
  x: MotionValue<number>;
  width: MotionValue<number>;
  mode: "button" | "link";
  href?: string;
  renderLink?: (props: LinkProps) => React.ReactElement;
  onSelect: (page: number, event: React.MouseEvent) => void;
}

/**
 * One of the seven places: a page, or an ellipsis that jumps five pages. Its content is drawn twice, the second time in
 * the marker's ink and clipped to the part of the place the marker covers.
 */
function Place({
  slot,
  back,
  target,
  current,
  direction,
  ready,
  x,
  width,
  mode,
  href,
  renderLink,
  onSelect,
}: PlaceProps) {
  const ref = React.useRef<HTMLLIElement>(null);
  const gap = slot === "gap";
  const Chevrons = back ? ChevronsLeft : ChevronsRight;

  const covered = useTransform(() => {
    const left = x.get();
    const element = ref.current;
    if (!element) return "inset(0 100% 0 0)";
    const { offsetLeft: start, offsetWidth: size } = element;
    const from = clamp(left - start, 0, size);
    const to = clamp(start + size - (left + width.get()), 0, size);
    return `inset(0 ${to}px 0 ${from}px)`;
  });

  const content = (
    <span className="relative inline-flex h-[1lh] items-center overflow-hidden whitespace-pre">
      <AnimatePresence initial={false} mode="popLayout" custom={direction}>
        <motion.span
          key={slot}
          custom={direction}
          variants={ROLLING}
          initial="enter"
          animate="shown"
          exit="gone"
          transition={direction === 0 ? CALM : ROLL}
          className="inline-flex items-center"
        >
          {gap ? (
            // At rest the dots; under the pointer or the focus, the way it jumps.
            <span className="inline-grid place-items-center *:col-start-1 *:row-start-1">
              <MoreHorizontal
                size={16}
                className="transition-opacity duration-150 ease-consort-out group-hover/place:opacity-0 group-focus-visible/place:opacity-0"
              />
              <Chevrons
                size={16}
                className="opacity-0 transition-opacity duration-150 ease-consort-out group-hover/place:opacity-100 group-focus-visible/place:opacity-100 rtl:-scale-x-100"
              />
            </span>
          ) : (
            slot
          )}
        </motion.span>
      </AnimatePresence>
    </span>
  );

  return (
    <li
      ref={ref}
      data-current={current ? "" : undefined}
      data-gap={gap ? "" : undefined}
      className="flex"
    >
      <Element
        mode={mode}
        href={href}
        renderLink={renderLink}
        aria-label={gap ? `${back ? "Back" : "Forward"} ${JUMP} pages` : `Page ${slot}`}
        aria-current={current ? "page" : undefined}
        onClick={current ? undefined : (event) => onSelect(target, event)}
        className={cn(
          ITEM,
          "group/place px-1.5 font-consort-accent tabular-nums",
          current ? "cursor-default text-consort-fg-muted" : PRESSABLE,
          // Until the marker is placed, the current page carries it on its own.
          current && !ready && "bg-consort-bg-inverse text-consort-fg-inverse",
        )}
      >
        {!current && <PixelGlow strength={GLOW} />}
        {content}
        <motion.span
          aria-hidden
          style={{ clipPath: covered }}
          className={cn(
            "pointer-events-none absolute inset-0 flex items-center justify-center text-consort-fg-inverse",
            !ready && "opacity-0",
          )}
        >
          {content}
        </motion.span>
      </Element>
    </li>
  );
}
