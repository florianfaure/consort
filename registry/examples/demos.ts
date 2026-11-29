"use client";

import type { ComponentType } from "react";
import type { PlaygroundState } from "@/registry/examples/types";
import { SegmentedControlDemo } from "@/registry/examples/segmented-control-demo";

export const DEMOS: Record<string, ComponentType<{ state: PlaygroundState }>> = {
  "segmented-control": SegmentedControlDemo,
};
