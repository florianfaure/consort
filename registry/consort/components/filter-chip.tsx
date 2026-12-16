"use client";

import * as React from "react";
import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import { Check } from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { playSound } from "@/registry/consort/lib/sounds";
import { Chip } from "@/registry/consort/ui/chip";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";
import { useScrollRow } from "@/registry/consort/ui/scroll-fade";

/** The icons' size, in px: Neume draws each size on its own grid, so it is asked for, not scaled. */
const ICON_SIZE = 16;

function sized(icon: React.ReactNode) {
  return React.isValidElement(icon) && typeof icon.type !== "string"
    ? React.cloneElement(icon as React.ReactElement<{ size?: number }>, { size: ICON_SIZE })
    : icon;
}

export interface FilterChipProps extends Omit<
  BaseToggle.Props,
  "className" | "render" | "children"
> {
  /** What it filters by: "Design", "Open", "This week". */
  children: React.ReactNode;
  /** A Neume icon before the label. Pressed, the check takes its place. */
  icon?: React.ReactNode;
  /** How many things it would show, after the label. */
  count?: number;
  className?: string;
}

/**
 * A filter you turn on and off: a word on a chip, with the Chip's pixel corners. Pressed, it fills
 * with the inverse ink and a check grows in before its label, pushing it along; pressed again, it
 * empties. In a `FilterChipGroup`, give it a `value`.
 *
 * Built on Base UI's Toggle, on the Chip's shape: `aria-pressed` and the keyboard come from there.
 */
export function FilterChip({ children, icon, count, className, ...props }: FilterChipProps) {
  return (
    <Chip
      render={
        <BaseToggle
          {...props}
          onPressedChange={(pressed, details) => {
            playSound(pressed ? "toggleOn" : "toggleOff");
            props.onPressedChange?.(pressed, details);
          }}
        />
      }
      data-slot="filter-chip"
      className={cn(
        "group/filter-chip relative isolate h-8 cursor-consort-pointer gap-0 px-3 font-medium",
        "[&:not(:has([data-slot=chip-remove]))]:pr-3",
        "text-consort-fg-muted hover:text-consort-fg",
        "data-pressed:bg-consort-bg-inverse data-pressed:text-consort-fg-inverse data-pressed:hover:text-consort-fg-inverse",
        // The tint under the pointer and on a press, pressed or not.
        "before:pointer-events-none before:absolute before:inset-0 before:-z-20 before:bg-current/6 before:content-['']",
        "before:opacity-0 before:transition-opacity before:duration-150 before:ease-consort-out",
        "hover:before:opacity-100 active:before:opacity-100",
        // A press sinks it quickly; let go, it springs back, as a Button.
        "[transition:scale_500ms_var(--consort-ease-spring),color_150ms_var(--consort-ease-out),background-color_150ms_var(--consort-ease-out)]",
        "active:scale-[0.96] active:[transition:scale_100ms_var(--consort-ease-out),color_150ms_var(--consort-ease-out),background-color_150ms_var(--consort-ease-out)]",
        "motion-reduce:active:scale-100",
        "data-disabled:pointer-events-none data-disabled:opacity-50",
        className,
      )}
    >
      {/* Its pixels light at a quiet strength at rest, and stronger on the filled chip. */}
      <PixelGlow strength={0.11} className="group-data-pressed/filter-chip:hidden" />
      <PixelGlow strength={0.2} className="hidden group-data-pressed/filter-chip:block" />
      {icon !== undefined ? (
        // The icon, and the check stacked on it: pressed, one gives way to the other.
        <span
          aria-hidden
          className="me-1.5 -ms-0.5 grid shrink-0 place-items-center overflow-visible! *:col-start-1 *:row-start-1"
        >
          <span className="flex transition-[opacity,scale] duration-200 ease-consort-out group-data-pressed/filter-chip:scale-50 group-data-pressed/filter-chip:opacity-0">
            {sized(icon)}
          </span>
          <span
            className={cn(
              "flex scale-50 opacity-0 transition-[opacity,scale] duration-200 ease-consort-out",
              "group-data-pressed/filter-chip:scale-100 group-data-pressed/filter-chip:opacity-100 group-data-pressed/filter-chip:[transition:opacity_150ms_var(--consort-ease-out),scale_400ms_var(--consort-ease-spring)]",
            )}
          >
            <Check size={ICON_SIZE} />
          </span>
        </span>
      ) : (
        // No icon: the check grows in from nothing, and the label makes room for it.
        <span
          aria-hidden
          className={cn(
            "grid shrink-0 grid-cols-[0fr] overflow-visible! transition-[grid-template-columns] duration-300 ease-consort-out",
            "group-data-pressed/filter-chip:grid-cols-[1fr] motion-reduce:transition-none",
          )}
        >
          <span className="flex min-w-0 overflow-hidden">
            <span
              className={cn(
                "-ms-0.5 me-1.5 flex scale-50 opacity-0 transition-[opacity,scale] duration-200 ease-consort-out",
                "group-data-pressed/filter-chip:scale-100 group-data-pressed/filter-chip:opacity-100 group-data-pressed/filter-chip:[transition:opacity_150ms_var(--consort-ease-out),scale_400ms_var(--consort-ease-spring)]",
              )}
            >
              <Check size={ICON_SIZE} />
            </span>
          </span>
        </span>
      )}
      <span className="truncate">{children}</span>
      {count !== undefined && (
        <span className="ms-1.5 shrink-0 tabular-nums opacity-60">{count}</span>
      )}
    </Chip>
  );
}

export interface FilterChipGroupProps<Value extends string = string> extends Omit<
  BaseToggleGroup.Props<Value>,
  "className" | "render"
> {
  /**
   * Whether the chips wrap onto new lines. `false` keeps them on one, scrolling sideways, its
   * edges fading where there are more: for a long set in a narrow place, as on a phone.
   */
  wrap?: boolean;
  className?: string;
}

/**
 * A set of filters, wrapping onto as many lines as it needs, or on one line that scrolls with
 * `wrap={false}`. Several can be on at once, or only one with `multiple={false}`; its value is
 * the list of those on. The arrow keys move between them, and `Tab` leaves the set. Give it an
 * `aria-label`.
 *
 * Built on Base UI's Toggle Group.
 */
export function FilterChipGroup<Value extends string = string>({
  multiple = true,
  wrap = true,
  className,
  ...props
}: FilterChipGroupProps<Value>) {
  if (!wrap) return <FilterChipRow multiple={multiple} className={className} {...props} />;
  return (
    <BaseToggleGroup
      data-slot="filter-chip-group"
      multiple={multiple}
      className={cn("flex flex-wrap items-center gap-2", className)}
      {...props}
    />
  );
}

/**
 * The set on one line: it scrolls sideways, by a swipe, a trackpad or a mouse wheel, and an edge
 * fades while there are chips past it. A chip reached with the arrow keys is brought into view
 * by the browser, clear of the fade (its scroll padding).
 */
function FilterChipRow<Value extends string = string>({
  className,
  style,
  ref: forwardedRef,
  ...props
}: Omit<FilterChipGroupProps<Value>, "wrap">) {
  const { ref, maskImage } = useScrollRow<HTMLDivElement>();
  return (
    <BaseToggleGroup
      data-slot="filter-chip-group"
      ref={(node: HTMLDivElement | null) => {
        ref.current = node;
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      }}
      className={cn(
        "flex flex-nowrap items-center gap-2",
        "overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        // A chip in focus stops this far from the edge, past its fade.
        "scroll-px-6",
        className,
      )}
      style={(state) => ({
        maskImage,
        ...(typeof style === "function" ? style(state) : style),
      })}
      {...props}
    />
  );
}
