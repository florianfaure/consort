"use client";

import * as React from "react";
import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import { cn } from "@/lib/utils";
import { Tooltip } from "@/registry/consort/components/tooltip";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

type Size = "sm" | "md";
type Variant = "muted" | "inverse";

/** Each size, as the Button's: its height and padding, its corners, and its square for an icon. */
const SIZES: Record<Size, { radius: string; label: string; icon: string }> = {
  sm: { radius: "rounded-consort-md", label: "h-8 gap-1.5 px-2.5", icon: "size-8" },
  md: { radius: "rounded-consort-lg", label: "h-10 gap-2 px-3", icon: "size-10" },
};

/** How a pressed toggle shows it: a quiet fill, or the inverse ink, and its pixels' strength. */
const VARIANTS: Record<Variant, { pressed: string; glow: number }> = {
  muted: {
    pressed:
      "[--toggle-fill:var(--consort-bg-muted)] data-pressed:bg-(--toggle-fill) data-pressed:text-consort-fg",
    glow: 0.11,
  },
  inverse: {
    pressed:
      "[--toggle-fill:var(--consort-bg-inverse)] data-pressed:bg-(--toggle-fill) data-pressed:text-consort-fg-inverse data-pressed:hover:text-consort-fg-inverse",
    glow: 0.2,
  },
};

/**
 * Two pressed toggles side by side join into one shape: the corners they share square off. A
 * toggle with a tooltip sits in the tooltip's wrapper, so its neighbours are looked for both
 * beside it and beside its wrapper; only a tooltip's wrapper, so two groups side by side never
 * join. The second one reaches 1 px back over the first with its fill, so no seam shows between
 * them on a screen that lands them between two pixels.
 */
const JOIN = cn(
  "data-pressed:[[data-pressed]+&]:rounded-s-none",
  "data-pressed:[[data-slot=tooltip]:has(>[data-pressed])+[data-slot=tooltip]>&]:rounded-s-none",
  "data-pressed:[[data-pressed]+&]:shadow-[-1px_0_0_var(--toggle-fill)]",
  "data-pressed:[[data-slot=tooltip]:has(>[data-pressed])+[data-slot=tooltip]>&]:shadow-[-1px_0_0_var(--toggle-fill)]",
  "rtl:data-pressed:[[data-pressed]+&]:shadow-[1px_0_0_var(--toggle-fill)]",
  "rtl:data-pressed:[[data-slot=tooltip]:has(>[data-pressed])+[data-slot=tooltip]>&]:shadow-[1px_0_0_var(--toggle-fill)]",
  "data-pressed:[&:has(+[data-pressed])]:rounded-e-none",
  "data-pressed:[[data-slot=tooltip]:has(+[data-slot=tooltip]>[data-pressed])>&]:rounded-e-none",
);

const ToggleContext = React.createContext<{ size: Size; variant: Variant } | null>(null);

type ToggleBaseProps = Omit<BaseToggle.Props, "className" | "render" | "children"> & {
  /** `sm` in a dense toolbar, `md` everywhere else. Taken from a group. */
  size?: Size;
  /** `muted` in a toolbar, `inverse` where the pressed state must stand out. Taken from a group. */
  variant?: Variant;
  /** Classes for the toggle. */
  className?: string;
};

type LabelToggleProps = {
  /** The words on the toggle. */
  children: React.ReactNode;
  /** An icon before the words. */
  iconStart?: React.ReactNode;
  icon?: never;
  label?: never;
  shortcut?: never;
};

type IconToggleProps = {
  /** A lone icon, in place of words. The toggle becomes square. */
  icon: React.ReactNode;
  /** What it switches on. It names the toggle for assistive tech, and fills its tooltip. */
  label: string;
  /** A keyboard shortcut, shown in the tooltip and announced through `aria-keyshortcuts`. */
  shortcut?: string;
  children?: never;
  iconStart?: never;
};

export type ToggleProps = ToggleBaseProps & (LabelToggleProps | IconToggleProps);

/** "⌘⇧P" → "Meta+Shift+P", for `aria-keyshortcuts`. */
function keyShortcuts(shortcut: string | undefined) {
  if (!shortcut) return undefined;
  const names: Record<string, string> = { "⌘": "Meta", "⇧": "Shift", "⌥": "Alt", "⌃": "Control" };
  return [...shortcut].map((key) => names[key] ?? key).join("+");
}

/**
 * A button that stays pressed: bold on or off, a filter, a pinned item. In the quiet ink at rest,
 * it fills when pressed. Under the pointer it tints and lights pixels; a press sinks it and it
 * springs back. A lone icon always has a label, shown in a tooltip.
 *
 * Built on Base UI's Toggle: `aria-pressed`, the keyboard and the group's arrow keys come from
 * there.
 */
export function Toggle({
  size,
  variant,
  className,
  icon,
  label,
  shortcut,
  iconStart,
  children,
  ...props
}: ToggleProps) {
  const group = React.useContext(ToggleContext);
  const resolvedSize = size ?? group?.size ?? "md";
  const resolvedVariant = variant ?? group?.variant ?? "muted";
  const lone = icon !== undefined;

  const toggle = (
    <BaseToggle
      data-slot="toggle"
      aria-label={lone ? label : undefined}
      aria-keyshortcuts={lone ? keyShortcuts(shortcut) : undefined}
      className={cn(
        // `overflow-hidden` keeps the pixel glow inside the rounded shape.
        "relative isolate inline-flex shrink-0 cursor-pointer items-center justify-center overflow-hidden text-sm font-medium whitespace-nowrap select-none",
        "text-consort-fg-muted hover:text-consort-fg",
        // A press sinks it quickly; let go, it springs back with a light bounce, as a Button.
        "[transition:scale_500ms_var(--consort-ease-spring),color_150ms_var(--consort-ease-out),background-color_150ms_var(--consort-ease-out),border-radius_200ms_var(--consort-ease-out)]",
        "active:scale-[0.96] active:[transition:scale_100ms_var(--consort-ease-out),color_150ms_var(--consort-ease-out),background-color_150ms_var(--consort-ease-out),border-radius_200ms_var(--consort-ease-out)]",
        "motion-reduce:active:scale-100",
        // The whole toggle tints under the pointer and on a press, pressed or not.
        "before:pointer-events-none before:absolute before:inset-0 before:-z-20 before:rounded-[inherit] before:bg-current/6 before:content-['']",
        "before:opacity-0 before:transition-opacity before:duration-150 before:ease-consort-out",
        "hover:before:opacity-100 active:before:opacity-100",
        "outline-2 outline-offset-2 outline-transparent focus-visible:z-10 focus-visible:outline-consort-ring",
        "data-disabled:pointer-events-none data-disabled:opacity-50",
        "[&_svg]:size-4 [&_svg]:shrink-0",
        VARIANTS[resolvedVariant].pressed,
        SIZES[resolvedSize].radius,
        lone ? SIZES[resolvedSize].icon : SIZES[resolvedSize].label,
        group && JOIN,
        className,
      )}
      {...props}
    >
      <PixelGlow strength={VARIANTS[resolvedVariant].glow} />
      {lone ? (
        icon
      ) : (
        <>
          {iconStart}
          {children}
        </>
      )}
    </BaseToggle>
  );

  return lone ? (
    <Tooltip label={label} shortcut={shortcut}>
      {toggle}
    </Tooltip>
  ) : (
    toggle
  );
}

export interface ToggleGroupProps<Value extends string = string> extends Omit<
  BaseToggleGroup.Props<Value>,
  "className" | "render"
> {
  /** The size of every toggle in the group. */
  size?: Size;
  /** How every toggle in the group shows it is pressed. */
  variant?: Variant;
  /** Classes for the group. */
  className?: string;
}

/**
 * Toggles side by side, for related options in a toolbar: text styles, an alignment, a view. One
 * is pressed at a time, or several with `multiple`. Two pressed toggles side by side join into one
 * shape. The arrow keys move between them, and `Tab` leaves the group. Give it an `aria-label`.
 *
 * Built on Base UI's Toggle Group.
 */
export function ToggleGroup<Value extends string = string>({
  size = "md",
  variant = "muted",
  className,
  ...props
}: ToggleGroupProps<Value>) {
  const context = React.useMemo(() => ({ size, variant }), [size, variant]);
  return (
    <ToggleContext.Provider value={context}>
      <BaseToggleGroup
        data-slot="toggle-group"
        className={cn("inline-flex items-center", className)}
        {...props}
      />
    </ToggleContext.Provider>
  );
}
