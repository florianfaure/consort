"use client";

import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { Sidebar as SidebarIcon } from "@neume-icons/react";
import { animate, motion, useMotionValue, useReducedMotion, type Transition } from "motion/react";
import { cn } from "@/lib/utils";
import { Drawer, DrawerContent, DrawerTitle } from "@/registry/consort/components/drawer";
import { ScrollArea } from "@/registry/consort/components/scroll-area";
import { Tooltip } from "@/registry/consort/components/tooltip";
import { Button } from "@/registry/consort/ui/button";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

/** Below this width, the sidebar leaves the page and slides in from the left, in a Drawer. */
const MOBILE_QUERY = "(max-width: 767px)";
/** The page marker glides to the page that becomes current, as the Dropdown Menu's highlight. */
const GLIDE: Transition = { type: "spring", bounce: 0.1, duration: 0.3 };

interface SidebarContextValue {
  /** Folded to a rail of icons, on a wide screen. */
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  /** On a narrow screen: the sidebar is a Drawer. */
  mobile: boolean;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

const SidebarContext = React.createContext<SidebarContextValue | null>(null);

function useSidebarContext(part: string) {
  const context = React.useContext(SidebarContext);
  if (!context) throw new Error(`${part} goes inside a SidebarProvider.`);
  return context;
}

/** The sidebar's state, for a part of your own: `collapsed`, `mobile`, and their setters. */
export function useSidebar() {
  return useSidebarContext("useSidebar");
}

function subscribe(onChange: () => void) {
  const query = window.matchMedia(MOBILE_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** Whether the screen is narrow. On the server, and on the first render, it is not. */
function useMobile() {
  return React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia(MOBILE_QUERY).matches,
    () => false,
  );
}

export interface SidebarProviderProps extends React.ComponentProps<"div"> {
  /** Folded to a rail of icons. Controlled; pair it with `onCollapsedChange`. */
  collapsed?: boolean;
  /** Folded at first, when not controlled. */
  defaultCollapsed?: boolean;
  /** Called when the trigger folds or unfolds it. */
  onCollapsedChange?: (collapsed: boolean) => void;
}

/**
 * Holds the sidebar's state and lays out the page: the sidebar, then your content beside it.
 * Put the `Sidebar` and your `<main>` inside, and a `SidebarTrigger` wherever it fits: on a
 * narrow screen, the trigger must stay on the page, since the sidebar leaves it.
 */
export function SidebarProvider({
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  className,
  children,
  ...props
}: SidebarProviderProps) {
  const [ownCollapsed, setOwnCollapsed] = React.useState(defaultCollapsed);
  const collapsed = collapsedProp ?? ownCollapsed;
  const setCollapsed = React.useCallback(
    (next: boolean) => {
      if (collapsedProp === undefined) setOwnCollapsed(next);
      onCollapsedChange?.(next);
    },
    [collapsedProp, onCollapsedChange],
  );
  const mobile = useMobile();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const context = React.useMemo(
    () => ({ collapsed, setCollapsed, mobile, mobileOpen, setMobileOpen }),
    [collapsed, setCollapsed, mobile, mobileOpen],
  );
  return (
    <SidebarContext.Provider value={context}>
      <div
        data-slot="sidebar-provider"
        className={cn("flex min-h-svh w-full", className)}
        {...props}
      >
        {children}
      </div>
    </SidebarContext.Provider>
  );
}

export type SidebarProps = React.ComponentProps<"aside">;

/**
 * The sidebar: a column beside the page, as tall as the screen, on a slightly darker ground.
 * Folded, it narrows to a rail of icons, and each item tells its name in a tooltip. On a narrow
 * screen it leaves the page and slides in from the left, in a Drawer opened by the trigger, and
 * closes when an item is picked.
 *
 * Inside: a `SidebarHeader`, a `SidebarContent` that scrolls, a `SidebarFooter`. Your own parts
 * can follow the fold with `group-data-collapsed/sidebar:` classes.
 */
export function Sidebar({ className, children, ...props }: SidebarProps) {
  const { collapsed, mobile, mobileOpen, setMobileOpen } = useSidebarContext("Sidebar");
  if (mobile) {
    return (
      <Drawer side="left" open={mobileOpen} onOpenChange={setMobileOpen}>
        <DrawerContent className="w-72">
          <DrawerTitle className="sr-only">Navigation</DrawerTitle>
          {/* The drawer's padding, less the sidebar's own. */}
          <div
            data-slot="sidebar"
            data-mobile=""
            className={cn("group/sidebar -m-4 flex flex-1 flex-col", className)}
          >
            {children}
          </div>
        </DrawerContent>
      </Drawer>
    );
  }
  return (
    <aside
      data-slot="sidebar"
      data-collapsed={collapsed ? "" : undefined}
      className={cn(
        "group/sidebar sticky top-0 flex h-svh shrink-0 flex-col overflow-hidden",
        // The edge is drawn inside, so it takes no room from the rail's 32 px items.
        "bg-consort-bg-subtle text-sm text-consort-fg shadow-[inset_-1px_0_0_var(--consort-border)] rtl:shadow-[inset_1px_0_0_var(--consort-border)]",
        // It folds and unfolds on the house ease, its labels fading as it goes.
        "transition-[width] duration-300 ease-consort-out motion-reduce:duration-0",
        // Folded, 8 px on either side of its 32 px items, as unfolded.
        collapsed ? "w-12" : "w-60",
        className,
      )}
      {...props}
    >
      {children}
    </aside>
  );
}

/** The top of the sidebar: a workspace, a logo, the trigger. */
export function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      className={cn(
        "flex shrink-0 flex-col gap-1 p-2",
        // In the drawer, clear of its close button, and centred on the same line.
        "group-data-mobile/sidebar:pe-12 group-data-mobile/sidebar:pt-3.5",
        className,
      )}
      {...props}
    />
  );
}

/** The bottom of the sidebar: the account, the settings. */
export function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-footer"
      className={cn("mt-auto flex shrink-0 flex-col gap-1 p-2", className)}
      {...props}
    />
  );
}

export interface SidebarContentProps extends React.ComponentProps<"nav"> {
  /** The navigation's name, for assistive tech. */
  "aria-label"?: string;
}

/**
 * The navigation, between the header and the footer: it scrolls when it is longer than the
 * screen. A marker sits under the current page's item and glides to the next one.
 */
export function SidebarContent({
  className,
  children,
  "aria-label": ariaLabel = "Main",
  ...props
}: SidebarContentProps) {
  return (
    <nav
      data-slot="sidebar-content"
      aria-label={ariaLabel}
      className={cn("flex min-h-0 flex-1 flex-col", className)}
      {...props}
    >
      <ScrollArea
        focusable={false}
        // The list takes the sidebar's width, folded too: it only scrolls down, never sideways.
        className="flex-1 [&_[data-slot=scroll-area-content]]:min-w-0!"
      >
        {/* `isolate`: the marker sits under every item, even while it glides past them. */}
        <div className="relative isolate flex flex-col gap-4 p-2">
          <PageMarker />
          {children}
        </div>
      </ScrollArea>
    </nav>
  );
}

/**
 * The marker under the current page's item, one per sidebar. It glides from item to item when
 * the page changes, and follows its item when the sidebar folds or a group opens.
 */
function PageMarker() {
  const ref = React.useRef<HTMLSpanElement>(null);
  const reduceMotion = useReducedMotion() ?? false;
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const width = useMotionValue(0);
  const height = useMotionValue(0);
  const opacity = useMotionValue(0);

  React.useEffect(() => {
    const list = ref.current?.parentElement;
    if (!list) return;
    let current: HTMLElement | null = null;
    const update = () => {
      const item = list.querySelector<HTMLElement>("[data-slot=sidebar-item][data-active]");
      if (!item) {
        current = null;
        opacity.set(0);
        return;
      }
      // A new page glides, unless the marker wasn't showing; the same one follows at once.
      const glide = !reduceMotion && current !== null && current !== item;
      current = item;
      // Measured against the list: folded, the item sits in its tooltip's positioned wrapper.
      const box = item.getBoundingClientRect();
      const origin = list.getBoundingClientRect();
      const to = {
        x: box.left - origin.left,
        y: box.top - origin.top,
        width: box.width,
        height: box.height,
      };
      if (glide) {
        animate(y, to.y, GLIDE);
        animate(height, to.height, GLIDE);
      } else {
        y.jump(to.y);
        height.jump(to.height);
      }
      // Across, it always follows its item at once: the item narrows as the sidebar folds.
      x.jump(to.x);
      width.jump(to.width);
      opacity.set(1);
    };
    update();
    const mutations = new MutationObserver(update);
    mutations.observe(list, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["data-active"],
    });
    const resizes = new ResizeObserver(update);
    resizes.observe(list);
    return () => {
      mutations.disconnect();
      resizes.disconnect();
    };
  }, [reduceMotion, x, y, width, height, opacity]);

  return (
    <motion.span
      ref={ref}
      aria-hidden
      data-slot="sidebar-marker"
      style={{ x, y, width, height, opacity }}
      // Placed from the left: it is measured from there, in either direction.
      className="pointer-events-none absolute top-0 left-0 -z-10 rounded-consort-md bg-consort-bg-muted"
    />
  );
}

export interface SidebarGroupProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** The group's name, above its items. Folded, a short line stands in its place. */
  label?: string;
  /** The items, as `SidebarItem`s. */
  children: React.ReactNode;
}

/** A group of items under a name: a list, each item in its own `<li>`. */
export function SidebarGroup({ label, className, children, ...props }: SidebarGroupProps) {
  const labelId = React.useId();
  return (
    <div
      data-slot="sidebar-group"
      role="group"
      aria-labelledby={label ? labelId : undefined}
      className={cn("flex flex-col gap-0.5", className)}
      {...props}
    >
      {label && (
        <div className="relative flex h-7 items-center px-2">
          <span
            id={labelId}
            className={cn(
              "truncate font-consort-accent text-xs text-consort-fg-subtle transition-opacity duration-150",
              "group-data-collapsed/sidebar:opacity-0",
            )}
          >
            {label}
          </span>
          {/* Folded, the name gives way to a short line, so the items keep their place. */}
          <span
            aria-hidden
            className={cn(
              "absolute start-2 top-1/2 h-px w-4 bg-consort-border opacity-0 transition-opacity duration-150",
              "group-data-collapsed/sidebar:opacity-100",
            )}
          />
        </div>
      )}
      <ul className="flex flex-col gap-0.5">
        {React.Children.map(children, (child) =>
          child == null || child === false ? null : <li className="flex">{child}</li>,
        )}
      </ul>
    </div>
  );
}

export interface SidebarItemProps extends useRender.ComponentProps<"a"> {
  /** A Neume icon before the label, asked for at 16 px. Folded, it is all that shows. */
  icon?: React.ReactNode;
  /** A count or a short status after the label, in the pixel accent. Folded, a dot on the icon. */
  badge?: React.ReactNode;
  /** The current page: its item takes the marker, and `aria-current="page"`. */
  active?: boolean;
  /** The label. Plain text, so the folded sidebar can show it in a tooltip. */
  children: React.ReactNode;
}

/**
 * A page of the navigation: an icon, a label, and a count when there is one. A link by default;
 * pass your router's link with `render`. Under the pointer it tints and lights pixels around the
 * cursor; the current page sits on the marker, in the full ink.
 */
export function SidebarItem({
  render,
  icon,
  badge,
  active = false,
  className,
  children,
  ...props
}: SidebarItemProps) {
  const { collapsed, mobile, setMobileOpen } = useSidebarContext("SidebarItem");
  const rail = collapsed && !mobile;
  const element = useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(
      {
        ...{ "data-slot": "sidebar-item", "data-active": active ? "" : undefined },
        "aria-current": active ? "page" : undefined,
        // On a phone, picking a page closes the drawer.
        onClick: () => {
          if (mobile) setMobileOpen(false);
        },
        className: cn(
          "group/item relative isolate flex h-8 min-w-0 items-center gap-2.5 overflow-hidden rounded-consort-md px-2",
          "text-start whitespace-nowrap text-consort-fg-muted outline-none select-none",
          "transition-colors duration-150",
          "[@media(hover:hover)]:hover:bg-consort-bg-muted/60 [@media(hover:hover)]:hover:text-consort-fg",
          "data-active:font-medium data-active:text-consort-fg",
          "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-consort-ring",
          // Folded, a 32 px square filling the rail, its icon where it was unfolded.
          rail ? "w-8" : "w-full",
          className,
        ),
        children: (
          <>
            <PixelGlow strength={0.11} />
            {icon != null && (
              <span
                className={cn(
                  "relative grid size-4 shrink-0 place-items-center text-consort-fg-subtle transition-colors duration-150",
                  "[&_svg]:size-4 [@media(hover:hover)]:group-hover/item:text-consort-fg",
                  active && "text-consort-fg",
                )}
              >
                {icon}
                {badge != null && (
                  // Folded, the count gives way to a dot on the icon.
                  <span
                    aria-hidden
                    className={cn(
                      "absolute -end-0.5 -top-0.5 size-1.5 rounded-full bg-consort-fg ring-2 ring-consort-bg-subtle",
                      "scale-0 transition-transform duration-200 ease-consort-out",
                      rail && "scale-100",
                    )}
                  />
                )}
              </span>
            )}
            <span
              className={cn(
                "min-w-0 flex-1 truncate transition-opacity duration-150",
                rail && "opacity-0",
              )}
            >
              {children}
            </span>
            {badge != null && (
              <span
                className={cn(
                  "shrink-0 font-consort-accent text-xs text-consort-fg-subtle tabular-nums transition-opacity duration-150",
                  rail && "opacity-0",
                )}
              >
                {badge}
              </span>
            )}
          </>
        ),
      },
      props,
    ),
  });
  if (!rail) return element;
  // Folded, the label shows in a tooltip, beside the rail.
  const label = typeof children === "string" ? children : undefined;
  return label ? (
    <Tooltip label={label} side="right">
      {element}
    </Tooltip>
  ) : (
    element
  );
}

export type SidebarTriggerProps = Omit<React.ComponentProps<"button">, "children"> & {
  /** Classes for the trigger's wrapper: to place it, or hide it on a wide screen. */
  className?: string;
  /** The button's look: `ghost` by default, as in a header. */
  variant?: "primary" | "secondary" | "ghost";
};

/**
 * The button that folds and unfolds the sidebar, or opens it on a narrow screen. Put it in the
 * sidebar's header, or in your page's header so it stays reachable on a phone. Its name shows in
 * a tooltip on its right. `className` goes to its wrapper, to place or hide it: `md:hidden`.
 */
export function SidebarTrigger({
  onClick,
  variant = "ghost",
  className,
  ...props
}: SidebarTriggerProps) {
  const { collapsed, setCollapsed, mobile, setMobileOpen } = useSidebarContext("SidebarTrigger");
  const label = mobile ? "Open navigation" : collapsed ? "Expand sidebar" : "Collapse sidebar";
  return (
    // A wrapper that follows its row's alignment, around the tooltip's own, which sits at the
    // start of the row.
    <span data-slot="sidebar-trigger" className={cn("inline-flex shrink-0", className)}>
      {/* Its name shows on the right, as the folded items' do: towards the page. */}
      <Tooltip label={label} side="right">
        <Button
          {...props}
          variant={variant}
          size="sm"
          icon={<SidebarIcon />}
          label={label}
          tooltip={false}
          aria-expanded={mobile ? undefined : !collapsed}
          onClick={(event) => {
            onClick?.(event);
            if (mobile) setMobileOpen(true);
            else setCollapsed(!collapsed);
          }}
        />
      </Tooltip>
    </span>
  );
}
