import * as React from "react";
import { cn } from "@/lib/utils";
import { Tooltip } from "@/registry/consort/components/tooltip";

type Variant = "primary" | "secondary" | "ghost" | "destructive";
type Size = "sm" | "md";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-consort-bg-inverse text-consort-fg-inverse hover:bg-consort-bg-inverse/85",
  secondary: "bg-consort-bg-muted text-consort-fg hover:bg-consort-border",
  ghost: "text-consort-fg hover:bg-consort-bg-muted",
  destructive: "bg-consort-negative text-consort-fg-inverse hover:bg-consort-negative/85",
};

/** Each size, and its padding on the side of an icon: an icon looks lighter than a word. */
const SIZES: Record<Size, { label: string; icon: string; start: string; end: string }> = {
  sm: { label: "h-8 gap-1.5 px-3", icon: "size-8", start: "pl-2.5", end: "pr-2.5" },
  md: { label: "h-10 gap-2 px-4", icon: "size-10", start: "pl-3", end: "pr-3" },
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
    "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full text-sm font-medium whitespace-nowrap select-none",
    "transition-[background-color,scale] duration-150 ease-consort-out",
    // A press sinks the button a little; reduced motion keeps it still.
    "active:scale-[0.97] motion-reduce:active:scale-100",
    "outline-2 outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
    "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
    "[&_svg]:size-4 [&_svg]:shrink-0",
    VARIANTS[variant],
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
  Pick<ButtonVariantsOptions, "variant" | "size">;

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
 * A button, with words or a lone icon. It sinks a little under a press and springs back.
 * A lone icon always has a label, shown in a tooltip.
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
  ...props
}: ButtonProps) {
  const shared = { "data-slot": "button", "data-variant": variant ?? "secondary", type };

  if (icon !== undefined) {
    const button = (
      <button
        {...shared}
        aria-label={label}
        aria-keyshortcuts={keyShortcuts(shortcut)}
        className={buttonVariants({ variant, size, icon: true, className })}
        {...props}
      >
        {icon}
      </button>
    );
    return tooltip ? (
      <Tooltip label={label ?? ""} shortcut={shortcut}>
        {button}
      </Tooltip>
    ) : (
      button
    );
  }

  return (
    <button
      {...shared}
      className={buttonVariants({
        variant,
        size,
        className: cn(iconStart && SIZES[size].start, iconEnd && SIZES[size].end, className),
      })}
      {...props}
    >
      {iconStart}
      {children}
      {iconEnd}
    </button>
  );
}
