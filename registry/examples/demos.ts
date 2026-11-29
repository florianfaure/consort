"use client";

import type { ComponentType } from "react";
import type { PlaygroundState } from "@/registry/examples/types";
import { SegmentedControlDemo } from "@/registry/examples/segmented-control-demo";
import SegmentedControlFullWidth from "@/registry/examples/segmented-control-full-width";
import SegmentedControlIcons from "@/registry/examples/segmented-control-icons";
import { SwitchDemo } from "@/registry/examples/switch-demo";
import SwitchDisabled from "@/registry/examples/switch-disabled";
import SwitchSettings from "@/registry/examples/switch-settings";
import { TabsDemo } from "@/registry/examples/tabs-demo";
import TabsIcons from "@/registry/examples/tabs-icons";
import TabsOverflow from "@/registry/examples/tabs-overflow";

/** The playground demo of each component, driven by its knobs. */
export const DEMOS: Record<string, ComponentType<{ state: PlaygroundState }>> = {
  "segmented-control": SegmentedControlDemo,
  switch: SwitchDemo,
  tabs: TabsDemo,
};

/** Standalone examples, shown with their own source (registry/examples/<name>.tsx). */
export const EXAMPLES: Record<string, ComponentType> = {
  "segmented-control-icons": SegmentedControlIcons,
  "segmented-control-full-width": SegmentedControlFullWidth,
  "switch-settings": SwitchSettings,
  "switch-disabled": SwitchDisabled,
  "tabs-icons": TabsIcons,
  "tabs-overflow": TabsOverflow,
};
