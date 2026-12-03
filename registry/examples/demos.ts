"use client";

import type { ComponentType } from "react";
import type { PlaygroundState } from "@/registry/examples/types";
import { DropdownMenuDemo } from "@/registry/examples/dropdown-menu-demo";
import DropdownMenuOptions from "@/registry/examples/dropdown-menu-options";
import { SegmentedControlDemo } from "@/registry/examples/segmented-control-demo";
import SegmentedControlFullWidth from "@/registry/examples/segmented-control-full-width";
import SegmentedControlIcons from "@/registry/examples/segmented-control-icons";
import { SwitchDemo } from "@/registry/examples/switch-demo";
import SwitchDisabled from "@/registry/examples/switch-disabled";
import SwitchSettings from "@/registry/examples/switch-settings";
import { TabsDemo } from "@/registry/examples/tabs-demo";
import TabsIcons from "@/registry/examples/tabs-icons";
import TabsOverflow from "@/registry/examples/tabs-overflow";
import { ToastDemo } from "@/registry/examples/toast-demo";
import ToastAction from "@/registry/examples/toast-action";
import ToastUpdate from "@/registry/examples/toast-update";
import { TooltipDemo } from "@/registry/examples/tooltip-demo";
import TooltipSides from "@/registry/examples/tooltip-sides";
import TooltipCopy from "@/registry/examples/tooltip-copy";
import TooltipDescription from "@/registry/examples/tooltip-description";

/** The playground demo of each component, driven by its knobs. */
export const DEMOS: Record<string, ComponentType<{ state: PlaygroundState }>> = {
  "dropdown-menu": DropdownMenuDemo,
  "segmented-control": SegmentedControlDemo,
  switch: SwitchDemo,
  tabs: TabsDemo,
  toast: ToastDemo,
  tooltip: TooltipDemo,
};

/** Standalone examples, shown with their own source (registry/examples/<name>.tsx). */
export const EXAMPLES: Record<string, ComponentType> = {
  "dropdown-menu-options": DropdownMenuOptions,
  "segmented-control-icons": SegmentedControlIcons,
  "segmented-control-full-width": SegmentedControlFullWidth,
  "switch-settings": SwitchSettings,
  "switch-disabled": SwitchDisabled,
  "tabs-icons": TabsIcons,
  "tabs-overflow": TabsOverflow,
  "toast-action": ToastAction,
  "toast-update": ToastUpdate,
  "tooltip-sides": TooltipSides,
  "tooltip-copy": TooltipCopy,
  "tooltip-description": TooltipDescription,
};
