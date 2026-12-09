"use client";

import * as React from "react";
import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";
import { cn } from "@/lib/utils";
import {
  DropdownMenuCheckboxItem,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  MenuOpenContext,
  MenuPanel,
  useMenuOpen,
  type DropdownMenuContentProps,
} from "@/registry/consort/components/dropdown-menu";

export type ContextMenuProps = BaseContextMenu.Root.Props;

/**
 * A menu of actions that opens where you right-click, or long-press with a finger. It comes out
 * of the pointer with Consort's reveal, and a highlight glides from item to item, as in the
 * Dropdown Menu, whose items it shares.
 *
 * Built on Base UI's Context Menu: the pointer anchor, the long press, focus, typeahead, submenus
 * and dismissal come from there.
 */
export function ContextMenu({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  ...props
}: ContextMenuProps) {
  const [open, setOpen] = useMenuOpen(openProp, defaultOpen, onOpenChange);
  return (
    <MenuOpenContext.Provider value={open}>
      <BaseContextMenu.Root open={open} onOpenChange={setOpen} {...props} />
    </MenuOpenContext.Provider>
  );
}

export interface ContextMenuTriggerProps extends Omit<BaseContextMenu.Trigger.Props, "className"> {
  className?: string;
}

/**
 * The area that opens the menu: a right-click, or a long press with a finger. Unstyled: it wraps
 * whatever the menu acts on, and is marked `data-popup-open` while its menu is open.
 */
export function ContextMenuTrigger({ className, ...props }: ContextMenuTriggerProps) {
  return (
    <BaseContextMenu.Trigger
      data-slot="context-menu-trigger"
      // A long press shouldn't select the text under the finger.
      className={cn("select-none", className)}
      {...props}
    />
  );
}

export type ContextMenuContentProps = DropdownMenuContentProps;

/** The menu's panel. It opens at the pointer, below it and to its end, and shifts to stay on screen. */
export function ContextMenuContent(props: ContextMenuContentProps) {
  return <MenuPanel slot="context-menu-content" {...props} />;
}

/** The items are the Dropdown Menu's: the same look, keys and pixels. */
export {
  DropdownMenuCheckboxItem as ContextMenuCheckboxItem,
  DropdownMenuGroup as ContextMenuGroup,
  DropdownMenuItem as ContextMenuItem,
  DropdownMenuLabel as ContextMenuLabel,
  DropdownMenuRadioGroup as ContextMenuRadioGroup,
  DropdownMenuRadioItem as ContextMenuRadioItem,
  DropdownMenuSeparator as ContextMenuSeparator,
  DropdownMenuShortcut as ContextMenuShortcut,
  DropdownMenuSub as ContextMenuSub,
  DropdownMenuSubContent as ContextMenuSubContent,
  DropdownMenuSubTrigger as ContextMenuSubTrigger,
};
