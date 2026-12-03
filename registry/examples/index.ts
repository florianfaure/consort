// Server-safe registry of playgrounds, looked up by component name. The matching demo
// components (client) are listed in demos.ts.
import type { Playground } from "@/registry/examples/types";
import { dropdownMenuPlayground } from "@/registry/examples/dropdown-menu.playground";
import { segmentedControlPlayground } from "@/registry/examples/segmented-control.playground";
import { switchPlayground } from "@/registry/examples/switch.playground";
import { tabsPlayground } from "@/registry/examples/tabs.playground";
import { toastPlayground } from "@/registry/examples/toast.playground";
import { tooltipPlayground } from "@/registry/examples/tooltip.playground";

export const PLAYGROUNDS: Record<string, Playground> = {
  "dropdown-menu": dropdownMenuPlayground,
  "segmented-control": segmentedControlPlayground,
  switch: switchPlayground,
  tabs: tabsPlayground,
  toast: toastPlayground,
  tooltip: tooltipPlayground,
};
