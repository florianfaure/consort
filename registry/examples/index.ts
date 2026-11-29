// Server-safe registry of playgrounds, looked up by component name. The matching demo
// components (client) are listed in demos.ts.
import type { Playground } from "@/registry/examples/types";
import { segmentedControlPlayground } from "@/registry/examples/segmented-control.playground";
import { switchPlayground } from "@/registry/examples/switch.playground";

export const PLAYGROUNDS: Record<string, Playground> = {
  "segmented-control": segmentedControlPlayground,
  switch: switchPlayground,
};
