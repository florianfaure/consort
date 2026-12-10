"use client";

import * as React from "react";
import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import { Minus, Plus } from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";
import { REVEAL } from "@/registry/consort/lib/motion-presets";

const curve = (ease: readonly number[]) => `cubic-bezier(${ease.join(", ")})`;

/**
 * Consort's reveal for content anchored to a trigger, passed to CSS as variables: the panel's
 * content comes out of its header, travelling 8 px down as it unblurs and fades in, and leaves
 * faster, back up, half as far. The panel opens at the reveal's pace and closes a little slower
 * than its content leaves, so the content is gone before the panel shuts.
 */
const PANEL_REVEAL = {
  "--reveal-from": `${-REVEAL.lift}px`,
  "--reveal-gone": `${-REVEAL.lift / 2}px`,
  "--reveal-blur": `${REVEAL.blur}px`,
  "--reveal-in": `${REVEAL.enter.duration}s`,
  "--reveal-in-ease": curve(REVEAL.enter.ease),
  "--reveal-out": `${REVEAL.exit.duration}s`,
  "--reveal-out-ease": curve(REVEAL.exit.ease),
  "--panel-out": "0.25s",
} as React.CSSProperties;

/** How brightly the pixels light up under the pointer, on a header. */
const GLOW = 0.11;

type Variant = "lines" | "framed" | "cards";

const VariantContext = React.createContext<Variant>("lines");

/**
 * Each variant: the accordion and a section. In a frame, the headers and the content are inset
 * 4 px, so the hover tint stays clear of the stroke, concentric with its corners.
 */
const VARIANTS: Record<Variant, { root: string; item: string; framed: boolean }> = {
  lines: { root: "", item: "border-consort-border not-last:border-b", framed: false },
  framed: {
    root: "rounded-consort-lg border border-consort-border",
    item: "border-consort-border not-last:border-b",
    framed: true,
  },
  cards: { root: "gap-2", item: "rounded-consort-lg border border-consort-border", framed: true },
};

export interface AccordionProps<Value = unknown> extends BaseAccordion.Root.Props<Value> {
  /**
   * `lines` in the flow of a page, such as a FAQ; `framed` for one block among other content,
   * such as a settings page or a sidebar; `cards` for sections that each stand apart.
   */
  variant?: Variant;
}

/**
 * Sections that open one at a time under their header, or several with `multiple`. A panel
 * slides open as its content comes out of the header, and the plus folds into a minus. The browser's
 * find in page opens a panel that holds what it found.
 *
 * Built on Base UI's Accordion: keyboard, focus and ARIA come from there.
 */
export function Accordion({
  className,
  hiddenUntilFound = true,
  variant = "lines",
  ...props
}: AccordionProps) {
  return (
    <VariantContext.Provider value={variant}>
      <BaseAccordion.Root
        data-slot="accordion"
        hiddenUntilFound={hiddenUntilFound}
        className={cn("flex w-full flex-col", VARIANTS[variant].root, className)}
        {...props}
      />
    </VariantContext.Provider>
  );
}

export interface AccordionItemProps extends Omit<BaseAccordion.Item.Props, "className"> {
  className?: string;
}

/**
 * One section: an `AccordionTrigger` and its `AccordionPanel`. A line parts it from the next, or
 * it is a card of its own.
 */
export function AccordionItem({ className, ...props }: AccordionItemProps) {
  const variant = React.useContext(VariantContext);
  return (
    <BaseAccordion.Item
      data-slot="accordion-item"
      className={cn(VARIANTS[variant].item, className)}
      {...props}
    />
  );
}

export interface AccordionTriggerProps extends Omit<BaseAccordion.Trigger.Props, "className"> {
  className?: string;
}

/**
 * The section's header, a button as wide as the accordion that opens and closes its panel.
 * Under the pointer it tints and lights pixels; the plus at its end folds into a minus as it opens.
 * An icon before the title takes the quieter ink. It sits in an `h3`.
 */
export function AccordionTrigger({ className, children, ...props }: AccordionTriggerProps) {
  const variant = React.useContext(VariantContext);
  return (
    <BaseAccordion.Header
      data-slot="accordion-header"
      className={cn("flex py-1", VARIANTS[variant].framed && "px-1")}
    >
      <BaseAccordion.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "group/trigger relative isolate flex min-h-10 w-full flex-1 cursor-pointer items-center gap-3 overflow-hidden rounded-consort-md px-3 py-2",
          "text-left text-sm font-medium text-consort-fg select-none",
          "transition-[background-color] duration-150 ease-consort-out hover:bg-consort-bg-muted",
          "outline-2 -outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
          "data-disabled:pointer-events-none data-disabled:opacity-50",
          "[&_svg]:size-4 [&_svg]:shrink-0 [&>svg]:text-consort-fg-subtle",
          className,
        )}
        {...props}
      >
        <PixelGlow strength={GLOW} />
        {children}
        {/* The plus turns a quarter on the house spring as it fades, and the minus, turning
            with it, takes its place: its upright bar seems to fold down. */}
        <span
          aria-hidden
          data-slot="accordion-sign"
          className="ml-auto grid text-consort-fg-subtle"
        >
          <Plus
            size={16}
            className={cn(
              "col-start-1 row-start-1",
              "[transition:rotate_500ms_var(--consort-ease-spring),opacity_200ms_var(--consort-ease-out)]",
              "group-data-panel-open/trigger:rotate-90 group-data-panel-open/trigger:opacity-0",
              "motion-reduce:[transition:opacity_150ms]",
            )}
          />
          <Minus
            size={16}
            className={cn(
              "col-start-1 row-start-1 -rotate-90 opacity-0",
              "[transition:rotate_500ms_var(--consort-ease-spring),opacity_200ms_var(--consort-ease-out)]",
              "group-data-panel-open/trigger:rotate-0 group-data-panel-open/trigger:opacity-100",
              "motion-reduce:[transition:opacity_150ms]",
            )}
          />
        </span>
      </BaseAccordion.Trigger>
    </BaseAccordion.Header>
  );
}

export interface AccordionPanelProps extends Omit<
  BaseAccordion.Panel.Props,
  "className" | "style"
> {
  /** Classes for the content, inside the panel: its padding, its text. */
  className?: string;
  style?: React.CSSProperties;
}

/**
 * What the section holds. It slides open to its content's height, and its content comes out of
 * the header with Consort's reveal; it lines up with the header's title.
 */
export function AccordionPanel({ className, children, style, ...props }: AccordionPanelProps) {
  const variant = React.useContext(VariantContext);
  return (
    <BaseAccordion.Panel
      data-slot="accordion-panel"
      style={{ ...PANEL_REVEAL, ...style }}
      className={cn(
        "group/panel h-(--accordion-panel-height) overflow-hidden",
        "transition-[height] duration-(--reveal-in) ease-(--reveal-in-ease)",
        "data-starting-style:h-0 data-ending-style:h-0",
        "data-ending-style:duration-(--panel-out) data-ending-style:ease-consort-in-out",
        // Reduced motion: the panel opens at once, and its content only fades.
        "motion-reduce:transition-none",
      )}
      {...props}
    >
      <div
        data-slot="accordion-content"
        className={cn(
          "px-3 pt-1 pb-4 text-sm text-pretty text-consort-fg-muted",
          // In a frame, it lines up with the header's title, inset with it.
          VARIANTS[variant].framed && "mx-1",
          "transition-[opacity,translate,filter] duration-(--reveal-in) ease-(--reveal-in-ease)",
          "group-data-starting-style/panel:translate-y-(--reveal-from) group-data-starting-style/panel:opacity-0 group-data-starting-style/panel:blur-(--reveal-blur)",
          "group-data-ending-style/panel:translate-y-(--reveal-gone) group-data-ending-style/panel:opacity-0 group-data-ending-style/panel:blur-(--reveal-blur)",
          "group-data-ending-style/panel:duration-(--reveal-out) group-data-ending-style/panel:ease-(--reveal-out-ease)",
          "motion-reduce:translate-y-0! motion-reduce:blur-none!",
          className,
        )}
      >
        {children}
      </div>
    </BaseAccordion.Panel>
  );
}
