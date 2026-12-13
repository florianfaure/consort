"use client";

import * as React from "react";
import { Toolbar as BaseToolbar } from "@base-ui/react/toolbar";
import { cn } from "@/lib/utils";
import { Toggle, type ToggleProps } from "@/registry/consort/components/toggle";
import { Button, type ButtonProps } from "@/registry/consort/ui/button";

export interface ToolbarProps extends Omit<BaseToolbar.Root.Props, "className"> {
  className?: string;
}

/**
 * A row of controls that acts as one: buttons, toggles, toggle groups and menu triggers, in a
 * frame, parted by thin lines. `Tab` enters it once, on the last control used; the arrow keys
 * move from control to control, across groups, and wrap at the ends. With
 * `orientation="vertical"`, it stands as a column, for a tool palette. Give it an `aria-label`.
 *
 * A Toggle Group inside it joins its keyboard: its toggles are reached with the same arrows.
 *
 * Built on Base UI's Toolbar: the roving focus and the ARIA come from there.
 */
export function Toolbar({ className, ...props }: ToolbarProps) {
  return (
    <BaseToolbar.Root
      data-slot="toolbar"
      className={cn(
        "group/toolbar flex w-fit max-w-full flex-wrap items-center gap-1",
        // A frame 4 px out from its controls, its corners concentric with theirs.
        "rounded-consort-lg border border-consort-border bg-consort-bg p-1",
        // In a column, its Toggle Groups stand as columns too.
        "data-[orientation=vertical]:flex-col data-[orientation=vertical]:[&>[data-slot=toggle-group]]:flex-col",
        className,
      )}
      {...props}
    />
  );
}

export interface ToolbarGroupProps extends Omit<BaseToolbar.Group.Props, "className"> {
  className?: string;
}

/**
 * Controls that belong together, such as undo and redo. `disabled` turns them all off at once.
 * For toggles, use a Toggle Group instead, with `size="sm"`.
 */
export function ToolbarGroup({ className, ...props }: ToolbarGroupProps) {
  return (
    <BaseToolbar.Group
      data-slot="toolbar-group"
      className={cn(
        "flex items-center gap-1 group-data-[orientation=vertical]/toolbar:flex-col",
        className,
      )}
      {...props}
    />
  );
}

type ToolbarItemProps = {
  /**
   * Whether it stays reachable by the arrow keys while disabled, so a keyboard user still
   * finds it and hears why it is off. On by default.
   */
  focusableWhenDisabled?: boolean;
};

export type ToolbarButtonProps = ButtonProps & ToolbarItemProps;

/**
 * A Button in the toolbar: small, ghost unless told otherwise, with words or a lone icon and
 * its tooltip. As the `render` of a menu or popover trigger, it opens its popup from the
 * toolbar and keeps the toolbar's arrow keys.
 */
export function ToolbarButton({
  disabled,
  focusableWhenDisabled,
  variant = "ghost",
  ...props
}: ToolbarButtonProps) {
  return (
    <BaseToolbar.Button
      data-slot="toolbar-button"
      disabled={disabled}
      focusableWhenDisabled={focusableWhenDisabled}
      render={<Button {...(props as ButtonProps)} variant={variant} size="sm" />}
    />
  );
}

export type ToolbarToggleProps = ToggleProps & ToolbarItemProps;

/**
 * A Toggle that stands alone in the toolbar, such as a quote or a grid: small, in the muted
 * fill. Toggles that go together belong in a Toggle Group instead.
 */
export function ToolbarToggle({ disabled, focusableWhenDisabled, ...props }: ToolbarToggleProps) {
  return (
    <BaseToolbar.Button
      data-slot="toolbar-toggle"
      disabled={disabled}
      focusableWhenDisabled={focusableWhenDisabled}
      render={<Toggle {...(props as ToggleProps)} size="sm" />}
    />
  );
}

export interface ToolbarSeparatorProps extends Omit<BaseToolbar.Separator.Props, "className"> {
  className?: string;
}

/**
 * A thin line between two groups of controls, across the toolbar: upright in a row, flat in a
 * column. Assistive tech hears it as a separator.
 */
export function ToolbarSeparator({ className, ...props }: ToolbarSeparatorProps) {
  return (
    <BaseToolbar.Separator
      data-slot="toolbar-separator"
      className={cn(
        "shrink-0 bg-consort-border",
        "data-[orientation=vertical]:mx-0.5 data-[orientation=vertical]:h-5 data-[orientation=vertical]:w-px",
        "data-[orientation=horizontal]:my-0.5 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-5",
        className,
      )}
      {...props}
    />
  );
}
