"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/** How far the page must scroll one way before the header goes or comes back, in px. */
const HYSTERESIS = 8;

/** The nearest ancestor that scrolls, or the page. */
function scroller(element: Element | null): HTMLElement | null {
  for (let node = element?.parentElement; node; node = node.parentElement) {
    if (node === document.body || node === document.documentElement) return null;
    const { overflowY } = getComputedStyle(node);
    if (/(auto|scroll)/.test(overflowY)) return node;
  }
  return null;
}

export interface SiteHeaderProps extends React.ComponentProps<"header"> {
  /**
   * Whether it slides away as the page scrolls down, and comes back as soon as it scrolls up.
   * Turn it off for a short page, or a header that must always show.
   */
  hideOnScroll?: boolean;
}

/**
 * The bar at the top of a site: a logo, a navigation, an action or two. It sticks to the top on
 * a frosted ground; once the page scrolls, a line draws under it. Scrolling down, it slides
 * away to leave the reading alone; scrolling up, it comes back at once. It stays while
 * something in it has the focus or a menu open.
 *
 * It writes its visible height to `--site-header-offset` on the page, so what sticks under it,
 * such as a table of contents, can follow it: `top-[calc(var(--site-header-offset,0px)+1rem)]`.
 */
export function SiteHeader({
  hideOnScroll = true,
  className,
  children,
  ...props
}: SiteHeaderProps) {
  const ref = React.useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = React.useState(false);
  const [hidden, setHidden] = React.useState(false);

  React.useEffect(() => {
    const header = ref.current;
    if (!header) return;
    const box = scroller(header);
    const target: HTMLElement | Window = box ?? window;
    const root = box ?? document.documentElement;
    const position = () => (box ? box.scrollTop : window.scrollY);
    let last = position();
    let frame = 0;
    let away = false;

    const update = () => {
      frame = 0;
      const y = position();
      const height = header.offsetHeight;
      // Something in it is in use: a link focused from the keyboard, a menu open.
      const busy = header.matches(":has(:focus-visible), :has([data-popup-open])");
      setScrolled(y > 0);
      if (!hideOnScroll || busy || y <= height) {
        away = false;
        last = y;
      } else if (y > last + HYSTERESIS) {
        away = true;
        last = y;
      } else if (y < last - HYSTERESIS) {
        away = false;
        last = y;
      }
      setHidden(away);
      root.style.setProperty("--site-header-offset", `${away ? 0 : height}px`);
    };
    const onScroll = () => {
      if (frame === 0) frame = requestAnimationFrame(update);
    };

    update();
    target.addEventListener("scroll", onScroll, { passive: true });
    header.addEventListener("focusin", onScroll);
    return () => {
      target.removeEventListener("scroll", onScroll);
      header.removeEventListener("focusin", onScroll);
      if (frame !== 0) cancelAnimationFrame(frame);
      root.style.removeProperty("--site-header-offset");
    };
  }, [hideOnScroll]);

  return (
    <header
      ref={ref}
      data-slot="site-header"
      data-scrolled={scrolled || undefined}
      data-hidden={hidden || undefined}
      className={cn(
        "sticky top-0 z-40 flex h-14 items-center gap-4 px-4 sm:px-6",
        "border-b border-transparent bg-consort-bg/80 backdrop-blur-md",
        "transition-[translate,border-color,opacity] duration-300 ease-consort-out",
        "data-scrolled:border-consort-border",
        "data-hidden:[translate:0_-100%]",
        // Reduced motion: it fades away instead of sliding.
        "motion-reduce:data-hidden:[translate:none] motion-reduce:data-hidden:opacity-0",
        className,
      )}
      {...props}
    >
      {children}
    </header>
  );
}
