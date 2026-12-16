import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import * as React from "react";
import { cn } from "@/lib/utils";
import type { SoundName } from "@/registry/consort/lib/sounds";
import { Tooltip } from "@/registry/consort/components/tooltip";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

/** The icons' size, in px: Neume draws each size on its own grid, so it is asked for, not scaled. */
const ICON_SIZE = 16;

/**
 * An icon from Neume asked for at the button's size. Anything else, an HTML or SVG element
 * included, is left as it is, fitted by CSS.
 */
function sized(icon: React.ReactNode) {
  return React.isValidElement(icon) && typeof icon.type !== "string"
    ? React.cloneElement(icon as React.ReactElement<{ size?: number }>, { size: ICON_SIZE })
    : icon;
}

type Variant = "primary" | "secondary" | "ghost" | "destructive";
type Size = "sm" | "md";

/**
 * Each variant's colours, and its tint under the pointer. Most tints are the text's own colour,
 * faint: it lightens a dark button and darkens a light one. The destructive button is quiet at
 * rest and fills with red only when it is about to be pressed.
 */
const VARIANTS: Record<Variant, string> = {
  // In dark mode the primary is light: a dark tint greys it fast, so it stays fainter.
  primary:
    "bg-consort-bg-inverse text-consort-fg-inverse before:bg-current/12 dark:before:bg-current/6",
  secondary: "bg-consort-bg-muted text-consort-fg before:bg-current/6",
  ghost: "text-consort-fg before:bg-current/6",
  destructive: cn(
    "bg-consort-negative/10 text-consort-fg-negative before:bg-consort-negative",
    "hover:text-consort-fg-inverse active:text-consort-fg-inverse data-popup-open:text-consort-fg-inverse",
  ),
};

/** How brightly the pixels light up under the pointer, on each variant. */
const GLOW: Record<Variant, number> = {
  primary: 0.22,
  secondary: 0.11,
  ghost: 0.11,
  destructive: 0.2,
};

/**
 * Each size, its corner radius, and its padding on the side of an icon: an icon looks lighter
 * than a word. The radius shrinks with the height, so a small button keeps the same shape.
 */
const SIZES: Record<
  Size,
  { radius: string; label: string; icon: string; start: string; end: string }
> = {
  sm: {
    radius: "rounded-consort-md",
    label: "h-8 gap-1.5 px-3",
    icon: "size-8",
    start: "pl-2.5",
    end: "pr-2.5",
  },
  md: {
    radius: "rounded-consort-lg",
    label: "h-10 gap-2 px-4",
    icon: "size-10",
    start: "pl-3",
    end: "pr-3",
  },
};

export interface ButtonVariantsOptions {
  /**
   * `primary` for the one main action of a view, `secondary` for the others, `ghost` in toolbars
   * and lists, `destructive` for an action that deletes or can't be undone.
   */
  variant?: Variant;
  /** `sm` for toolbars and dense UI, `md` everywhere else. */
  size?: Size;
  /** A square button for a lone icon. */
  icon?: boolean;
  className?: string;
}

/**
 * The classes of a button, for an element that must look like one without being a `button`:
 * a link, or a trigger rendered by another component.
 */
export function buttonVariants({
  variant = "secondary",
  size = "md",
  icon = false,
  className,
}: ButtonVariantsOptions = {}) {
  return cn(
    // `overflow-hidden` keeps the pixel glow inside the rounded shape.
    "relative isolate inline-flex shrink-0 cursor-consort-pointer items-center justify-center overflow-hidden text-sm font-medium whitespace-nowrap select-none",
    // A press sinks the button quickly; let go, it springs back with a light bounce.
    "[transition:scale_500ms_var(--consort-ease-spring),color_150ms_var(--consort-ease-out)]",
    "active:scale-[0.96] active:[transition:scale_100ms_var(--consort-ease-out),color_150ms_var(--consort-ease-out)]",
    "motion-reduce:active:scale-100",
    // The whole button tints under the pointer, on a press, and while its popup is open.
    "before:pointer-events-none before:absolute before:inset-0 before:-z-20 before:rounded-[inherit] before:content-['']",
    "before:opacity-0 before:transition-opacity before:duration-150 before:ease-consort-out",
    "hover:before:opacity-100 active:before:opacity-100 data-popup-open:before:opacity-100",
    "outline-2 outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
    "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
    "[&_svg]:size-4 [&_svg]:shrink-0",
    VARIANTS[variant],
    SIZES[size].radius,
    icon ? SIZES[size].icon : SIZES[size].label,
    className,
  );
}

/** "⌘⇧P" → "Meta+Shift+P", for `aria-keyshortcuts`. */
function keyShortcuts(shortcut: string | undefined) {
  if (!shortcut) return undefined;
  const names: Record<string, string> = { "⌘": "Meta", "⇧": "Shift", "⌥": "Alt", "⌃": "Control" };
  return [...shortcut].map((key) => names[key] ?? key).join("+");
}

type ButtonBaseProps = Omit<React.ComponentProps<"button">, "children"> &
  Pick<ButtonVariantsOptions, "variant" | "size"> & {
    /**
     * The sound of a press, once the app has turned sounds on: a `tap`, or `false` when what the
     * button does makes a sound of its own.
     */
    sound?: SoundName | false;
    /** Makes it a link, an `<a>` with the button's look, glow and tooltip. */
    href?: string;
    /** With `href`: `_blank` opens a new tab (and sets `rel="noopener noreferrer"`). */
    target?: React.HTMLAttributeAnchorTarget;
    /** With `href`: the link's relationship to its page. */
    rel?: string;
    /**
     * Another element to render with the button's look, glow and tooltip: your router's link,
     * `render={<NextLink href="/pricing" />}`, or another component's trigger.
     */
    render?: useRender.ComponentProps<"button">["render"];
  };

type LabelButtonProps = {
  /** The words on the button. */
  children?: React.ReactNode;
  /** An icon before the words. */
  iconStart?: React.ReactNode;
  /** An icon after the words: a chevron, an arrow out. */
  iconEnd?: React.ReactNode;
  icon?: never;
  label?: never;
  shortcut?: never;
  tooltip?: never;
};

type IconButtonProps = {
  /** A lone icon, in place of words. The button becomes square. */
  icon: React.ReactNode;
  /** What the button does. It names the button for assistive tech, and fills its tooltip. */
  label: string;
  /** A keyboard shortcut, shown in the tooltip and announced through `aria-keyshortcuts`. */
  shortcut?: string;
  /**
   * The tooltip that names the icon, on hover and keyboard focus. Turn it off only for an icon
   * read at a glance where it sits, like the cross that closes a dialog.
   */
  tooltip?: boolean;
  children?: never;
  iconStart?: never;
  iconEnd?: never;
};

export type ButtonProps = ButtonBaseProps & (LabelButtonProps | IconButtonProps);

/**
 * A button, with words or a lone icon. Under the pointer it tints, and pixels light up around
 * the cursor and trail behind it; a press sinks it a little before it springs back.
 * A lone icon always has a label, shown in a tooltip. With `href` it is a link, and keeps all of
 * that; `render` takes your router's link instead.
 */
export function Button({
  variant,
  size = "md",
  className,
  type = "button",
  icon,
  label,
  shortcut,
  tooltip = true,
  iconStart,
  iconEnd,
  children,
  sound = "tap",
  href,
  target,
  rel,
  render,
  ...props
}: ButtonProps) {
  const iconOnly = icon !== undefined;
  const link = render === undefined && href !== undefined;
  // A link that opens a new tab says so to assistive tech, as the Link does.
  const newTab = link && target === "_blank";
  const NEW_TAB = " (opens in a new tab)";
  const element = useRender({
    render: link ? (
      // Its words, icon and glow reach it through `useRender`, where the rule can't see them.
      // eslint-disable-next-line jsx-a11y/anchor-has-content
      <a
        href={href}
        target={target}
        rel={rel ?? (target === "_blank" ? "noopener noreferrer" : undefined)}
      />
    ) : (
      render
    ),
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        ...{
          "data-slot": "button",
          "data-variant": variant ?? "secondary",
          // Read by Consort's sounds on a press, once the app has turned them on.
          "data-sound": sound || "off",
        },
        // A `type` only on a real button: a link has none.
        type: render === undefined && !link ? type : undefined,
        "aria-label": iconOnly ? (newTab ? `${label}${NEW_TAB}` : label) : undefined,
        "aria-keyshortcuts": iconOnly ? keyShortcuts(shortcut) : undefined,
        className: iconOnly
          ? buttonVariants({ variant, size, icon: true, className })
          : buttonVariants({
              variant,
              size,
              className: cn(iconStart && SIZES[size].start, iconEnd && SIZES[size].end, className),
            }),
        children: (
          <>
            <PixelGlow strength={GLOW[variant ?? "secondary"]} />
            {iconOnly ? (
              sized(icon)
            ) : (
              <>
                {sized(iconStart)}
                {children}
                {newTab && <span className="sr-only">{NEW_TAB}</span>}
                {sized(iconEnd)}
              </>
            )}
          </>
        ),
      },
      props,
    ),
  });

  return iconOnly && tooltip ? (
    <Tooltip label={label ?? ""} shortcut={shortcut}>
      {element}
    </Tooltip>
  ) : (
    element
  );
}
