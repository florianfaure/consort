"use client";

import {
  SegmentedControl,
  SegmentedControlItem,
  type SegmentedControlProps,
} from "@/registry/consort/components/segmented-control";
import { RANGES } from "@/registry/examples/segmented-control.playground";
import type { PlaygroundState } from "@/registry/examples/types";

export function SegmentedControlDemo({ state }: { state: PlaygroundState }) {
  return (
    <SegmentedControl
      defaultValue="week"
      aria-label="Range"
      variant={state.variant as SegmentedControlProps["variant"]}
      size={state.size as SegmentedControlProps["size"]}
      elastic={state.elastic !== "off"}
      fling={state.fling !== "off"}
    >
      {RANGES.map((item) => (
        <SegmentedControlItem key={item.value} value={item.value}>
          {item.label}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  );
}
