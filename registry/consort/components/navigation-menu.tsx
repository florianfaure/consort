"use client";

import * as React from "react";
import { NavigationMenu as BaseNavigationMenu } from "@base-ui/react/navigation-menu";
import { ChevronDown } from "@neume-icons/react";
import { animate, motion, useMotionValue, useReducedMotion, type Transition } from "motion/react";
import { cn } from "@/lib/utils";
import { ANCHORED_REVEAL, REVEAL } from "@/registry/consort/lib/motion-presets";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

/** The hover pill gliding from item to item, and fading in or out: the Tabs' pill. */
const GLIDE: Transition = { type: "spring", bounce: 0, duration: 0.3 };
const FADE: Transition = { duration: 0.15 };
const GLOW = 0.11;

const curve = (ease: readonly number[]) => `cubic-bezier(${ease.join(", ")})`;

/**
 * Consort's reveal, passed to CSS as variables: Base UI runs the menu's transitions in CSS, and
 * waits for them before it removes what leaves. The panel comes out of its trigger like any
 * anchored content; the content inside it hands over sideways, three lifts, in the direction the
 * pointer went.
 */
const REVEAL_VARS = {
  "--reveal-blur": `${REVEAL.blur}px`,
  "--reveal-in": `${REVEAL.enter.duration}s`,
  "--reveal-in-ease": curve(REVEAL.enter.ease),
  "--reveal-out": `${REVEAL.exit.duration}s`,
  "--reveal-out-ease": curve(REVEAL.exit.ease),
  "--reveal-across": `${REVEAL.lift * 3}px`,
  "--reveal-across-gone": `${(REVEAL.lift * 3) / 2}px`,
} as React.CSSProperties;

type ListContextValue = {
  /** Brings the pill under an item, gliding there if it is already shown. */
  hover: (item: HTMLElement) => void;
};

const ListContext = React.createContext<ListContextValue | null>(null);

/** Set inside a content panel: a link there is a row, not an item of the bar. */
const InContentContext = React.createContext(false);

export type NavigationMenuProps = BaseNavigationMenu.Root.Props;

/**
 * A site's main navigation: a bar of links and of triggers that open panels of links under them.
 * A pill follows the pointer along the bar; the panel comes out of its trigger with Consort's
 * reveal, and moving to another trigger resizes it and slides it there, while the content hands
 * over in the direction the pointer went.
 *
 * Built on Base UI's Navigation Menu: hover and click, the delays, the keyboard, focus and the
 * positioning come from there.
 */
export function NavigationMenu({ className, children, style, ...props }: NavigationMenuProps) {
  return (
    <BaseNavigationMenu.Root
      data-slot="navigation-menu"
      className={cn("relative", className)}
      style={{ ...REVEAL_VARS, ...(style as React.CSSProperties) }}
      {...props}
    >
      {children}
      <BaseNavigationMenu.Portal>
        <BaseNavigationMenu.Positioner
          side="bottom"
          align="center"
          sideOffset={8}
          collisionPadding={8}
          style={REVEAL_VARS}
          className={cn(
            "z-(--consort-z-overlay,50) h-(--positioner-height) w-(--positioner-width) max-w-(--available-width)",
            // Moving to another trigger, the panel slides there at the reveal's pace.
            "transition-[top,left,right,bottom] duration-(--reveal-in) ease-(--reveal-in-ease) data-instant:transition-none",
          )}
        >
          <BaseNavigationMenu.Popup
            data-slot="navigation-menu-popup"
            className={cn(
              "relative h-(--popup-height) w-(--popup-width) origin-(--transform-origin) overflow-hidden rounded-consort-lg bg-consort-bg-raised outline-none",
              "shadow-[0_0_0_1px_var(--consort-border),var(--consort-shadow-md)]",
              // It resizes to each content, and comes out of its trigger with the anchored reveal.
              "transition-[opacity,filter,translate,width,height] duration-(--reveal-in) ease-(--reveal-in-ease)",
              ANCHORED_REVEAL,
              "data-starting-style:opacity-0 data-starting-style:blur-(--reveal-blur) data-starting-style:[--reveal:1]",
              "data-ending-style:opacity-0 data-ending-style:blur-(--reveal-blur) data-ending-style:[--reveal:0.5]",
              "data-ending-style:duration-(--reveal-out) data-ending-style:ease-(--reveal-out-ease)",
              "motion-reduce:blur-none! motion-reduce:translate-none!",
            )}
          >
            <BaseNavigationMenu.Viewport className="relative size-full overflow-hidden" />
          </BaseNavigationMenu.Popup>
        </BaseNavigationMenu.Positioner>
      </BaseNavigationMenu.Portal>
    </BaseNavigationMenu.Root>
  );
}

export type NavigationMenuListProps = BaseNavigationMenu.List.Props;

/** The bar. A pill follows the pointer along it, and rests on the trigger whose panel is open. */
export function NavigationMenuList({
  className,
  children,
  onPointerLeave,
  ...props
}: NavigationMenuListProps) {
  const list = React.useRef<HTMLUListElement>(null);
  const reduceMotion = useReducedMotion() ?? false;
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const width = useMotionValue(0);
  const height = useMotionValue(0);
  const opacity = useMotionValue(0);
  const hovered = React.useRef(false);

  const context = React.useMemo<ListContextValue>(
    () => ({
      hover(item) {
        const calm = reduceMotion;
        y.jump(item.offsetTop);
        height.jump(item.offsetHeight);
        // Appearing, the pill starts under the item; already shown, it glides there.
        if (opacity.get() < 0.05 || calm) {
          x.jump(item.offsetLeft);
          width.jump(item.offsetWidth);
        } else {
          animate(x, item.offsetLeft, GLIDE);
          animate(width, item.offsetWidth, GLIDE);
        }
        animate(opacity, 1, calm ? { duration: 0 } : FADE);
      },
    }),
    [reduceMotion, x, y, width, height, opacity],
  );

  /** Off the bar, the pill goes back to the open trigger, or fades when nothing is open. */
  const settle = React.useCallback(() => {
    if (hovered.current) return;
    const open = list.current?.querySelector<HTMLElement>("[data-popup-open]");
    if (open) context.hover(open);
    else animate(opacity, 0, reduceMotion ? { duration: 0 } : FADE);
  }, [context, opacity, reduceMotion]);

  // A panel opening or closing while the pointer is elsewhere moves the pill with it.
  React.useEffect(() => {
    const element = list.current;
    if (!element) return;
    const observer = new MutationObserver(settle);
    observer.observe(element, { subtree: true, attributeFilter: ["data-popup-open"] });
    return () => observer.disconnect();
  }, [settle]);

  return (
    <ListContext.Provider value={context}>
      <BaseNavigationMenu.List
        ref={list}
        data-slot="navigation-menu-list"
        className={cn("relative flex items-center gap-1", className)}
        onPointerEnter={() => {
          hovered.current = true;
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          hovered.current = false;
          settle();
        }}
        {...props}
      >
        <motion.li
          aria-hidden
          role="presentation"
          style={{ x, y, width, height, opacity }}
          className="pointer-events-none absolute top-0 left-0 rounded-consort-md bg-consort-bg-muted"
        />
        {children}
      </BaseNavigationMenu.List>
    </ListContext.Provider>
  );
}

export type NavigationMenuItemProps = BaseNavigationMenu.Item.Props;

/**
 * One entry of the bar: a trigger with its content, or a lone link. It stays unpositioned, so the
 * pill measures its trigger against the bar.
 */
export function NavigationMenuItem(props: NavigationMenuItemProps) {
  return <BaseNavigationMenu.Item data-slot="navigation-menu-item" {...props} />;
}

/** An entry of the bar: a trigger, or a link straight in it. */
const BAR_ITEM = cn(
  "relative isolate inline-flex h-9 cursor-consort-pointer items-center gap-1 rounded-consort-md px-3 text-sm font-medium whitespace-nowrap select-none",
  "text-consort-fg-muted transition-colors duration-150 ease-consort-out hover:text-consort-fg",
  "data-popup-open:text-consort-fg aria-[current=page]:text-consort-fg",
  "outline-2 outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
);

export type NavigationMenuTriggerProps = BaseNavigationMenu.Trigger.Props;

/** Opens its content under the pointer, on a click or a tap, or with the keyboard. */
export function NavigationMenuTrigger({
  className,
  children,
  onPointerEnter,
  ...props
}: NavigationMenuTriggerProps) {
  const list = React.useContext(ListContext);
  return (
    <BaseNavigationMenu.Trigger
      data-slot="navigation-menu-trigger"
      className={cn("group/trigger", BAR_ITEM, "pr-2", className)}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        if (event.pointerType === "mouse") list?.hover(event.currentTarget);
      }}
      {...props}
    >
      <PixelGlow strength={GLOW} />
      {children}
      <ChevronDown
        size={16}
        aria-hidden
        className="size-4 text-consort-fg-subtle transition-transform duration-(--reveal-in) ease-(--reveal-in-ease) group-data-popup-open/trigger:rotate-180 motion-reduce:transition-none"
      />
    </BaseNavigationMenu.Trigger>
  );
}

export type NavigationMenuContentProps = BaseNavigationMenu.Content.Props;

/**
 * What a trigger opens, carried into the panel. It sets its own size, such as a grid of
 * `w-[28rem]`: the panel resizes to it. Coming from another trigger, it slides in from the side
 * the pointer came from, and the one before slides out the other way.
 */
export function NavigationMenuContent({ className, ...props }: NavigationMenuContentProps) {
  return (
    <InContentContext.Provider value={true}>
      <BaseNavigationMenu.Content
        data-slot="navigation-menu-content"
        className={cn(
          "p-2",
          "transition-[opacity,translate,filter] duration-(--reveal-in) ease-(--reveal-in-ease)",
          "data-starting-style:opacity-0 data-starting-style:blur-(--reveal-blur)",
          "data-starting-style:data-[activation-direction=right]:translate-x-(--reveal-across)",
          "data-starting-style:data-[activation-direction=left]:-translate-x-(--reveal-across)",
          "data-ending-style:opacity-0 data-ending-style:blur-(--reveal-blur)",
          "data-ending-style:data-[activation-direction=right]:-translate-x-(--reveal-across-gone)",
          "data-ending-style:data-[activation-direction=left]:translate-x-(--reveal-across-gone)",
          "data-ending-style:duration-(--reveal-out) data-ending-style:ease-(--reveal-out-ease)",
          "motion-reduce:blur-none! motion-reduce:translate-none!",
          className,
        )}
        {...props}
      />
    </InContentContext.Provider>
  );
}

export type NavigationMenuLinkProps = BaseNavigationMenu.Link.Props;

/**
 * A link. In the bar, it sits beside the triggers and takes the pill; in a content panel, it is a
 * row that tints under the pointer, for a title and a line of description. Set `active` on the
 * link to the current page.
 */
export function NavigationMenuLink({
  className,
  children,
  onPointerEnter,
  ...props
}: NavigationMenuLinkProps) {
  const inContent = React.useContext(InContentContext);
  const list = React.useContext(ListContext);
  return (
    <BaseNavigationMenu.Link
      data-slot="navigation-menu-link"
      className={cn(
        inContent
          ? cn(
              "relative isolate flex cursor-consort-pointer flex-col gap-0.5 overflow-hidden rounded-consort-md px-3 py-2.5 text-sm text-consort-fg",
              "before:pointer-events-none before:absolute before:inset-0 before:-z-20 before:rounded-[inherit] before:bg-current/6 before:content-['']",
              "before:opacity-0 before:transition-opacity before:duration-150 before:ease-consort-out hover:before:opacity-100 focus-visible:before:opacity-100",
              "outline-2 -outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
            )
          : BAR_ITEM,
        typeof className === "string" ? className : undefined,
      )}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        if (!inContent && event.pointerType === "mouse") list?.hover(event.currentTarget);
      }}
      {...props}
    >
      <PixelGlow strength={GLOW} />
      {children}
    </BaseNavigationMenu.Link>
  );
}
