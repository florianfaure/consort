"use client";

import * as React from "react";
import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import { ChevronDown } from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { playSound } from "@/registry/consort/lib/sounds";
import { PANEL_CONTENT_REVEAL, PANEL_REVEAL_VARS } from "@/registry/consort/lib/motion-presets";
import { Button } from "@/registry/consort/ui/button";

export interface CollapsibleProps extends Omit<BaseCollapsible.Root.Props, "className"> {
  className?: string;
}

/**
 * One piece of content that opens under its trigger: advanced options, the rest of a list, the
 * details of a line. For several sections, one under the other, use the Accordion.
 *
 * Built on Base UI's Collapsible: keyboard, focus and ARIA come from there.
 */
export function Collapsible({ className, ...props }: CollapsibleProps) {
  return (
    <BaseCollapsible.Root
      data-slot="collapsible"
      className={cn("flex flex-col items-start", className)}
      {...props}
      onOpenChange={(open, details) => {
        playSound(open ? "open" : "close");
        props.onOpenChange?.(open, details);
      }}
    />
  );
}

export interface CollapsibleTriggerProps extends Omit<BaseCollapsible.Trigger.Props, "className"> {
  className?: string;
}

/**
 * The button that opens and closes the panel: a small ghost Button whose chevron turns over on
 * the house spring as the panel opens. Its children are its words. Pass `render` for a trigger
 * of your own; the chevron is then yours to add.
 */
export function CollapsibleTrigger({ className, ...props }: CollapsibleTriggerProps) {
  return (
    <BaseCollapsible.Trigger
      data-slot="collapsible-trigger"
      render={
        <Button
          variant="ghost"
          size="sm"
          iconEnd={
            <ChevronDown
              data-slot="collapsible-chevron"
              className={cn(
                "text-consort-fg-subtle",
                "[transition:rotate_500ms_var(--consort-ease-spring)]",
                "group-data-panel-open/collapsible-trigger:rotate-180",
                "motion-reduce:transition-none",
              )}
            />
          }
        />
      }
      className={cn("group/collapsible-trigger", className)}
      {...props}
    />
  );
}

export interface CollapsiblePanelProps extends Omit<
  BaseCollapsible.Panel.Props,
  "className" | "style"
> {
  /** Classes for the content, inside the panel: its padding, its layout. */
  className?: string;
  style?: React.CSSProperties;
}

/**
 * What the trigger shows. It slides open to its content's height, and its content comes out of
 * the trigger with Consort's reveal. The browser's find in page searches it while it is closed,
 * and opens it on a match.
 */
export function CollapsiblePanel({
  className,
  children,
  style,
  hiddenUntilFound = true,
  ...props
}: CollapsiblePanelProps) {
  return (
    <BaseCollapsible.Panel
      data-slot="collapsible-panel"
      hiddenUntilFound={hiddenUntilFound}
      style={{ ...(PANEL_REVEAL_VARS as React.CSSProperties), ...style }}
      className={cn(
        "group/panel h-(--collapsible-panel-height) self-stretch overflow-hidden",
        "transition-[height] duration-(--reveal-in) ease-(--reveal-in-ease)",
        "data-starting-style:h-0 data-ending-style:h-0",
        "data-ending-style:duration-(--panel-out) data-ending-style:ease-consort-in-out",
        // Reduced motion: the panel opens at once, and its content only fades.
        "motion-reduce:transition-none",
      )}
      {...props}
    >
      <div
        data-slot="collapsible-content"
        className={cn("pt-2 text-sm text-consort-fg", PANEL_CONTENT_REVEAL, className)}
      >
        {children}
      </div>
    </BaseCollapsible.Panel>
  );
}
