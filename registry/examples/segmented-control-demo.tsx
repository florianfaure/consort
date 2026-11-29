"use client";

import type { Transition } from "motion/react";
import { Calendar, Grid, Kanban, List } from "@neume-icons/react";
import {
  SegmentedControl,
  SegmentedControlItem,
  type SegmentedControlProps,
} from "@/registry/consort/components/segmented-control";
import {
  ICON_ITEMS,
  MOTION,
  TEXT_ITEMS,
} from "@/registry/examples/segmented-control.playground";
import type { PlaygroundState } from "@/registry/examples/types";

const ICONS = { List, Grid, Kanban, Calendar };

export function SegmentedControlDemo({ state }: { state: PlaygroundState }) {
  const icons = state.content === "icons";
  const items = icons ? ICON_ITEMS : TEXT_ITEMS;
  const transition = MOTION[state.motion as keyof typeof MOTION] as Transition | undefined;

  return (
    <SegmentedControl
      // Remount on content change so the default value matches the new set of items.
      key={state.content}
      defaultValue={items[1].value}
      aria-label={icons ? "View" : "Range"}
      variant={state.variant as SegmentedControlProps["variant"]}
      size={state.size as SegmentedControlProps["size"]}
      transition={transition}
    >
      {items.map((item) => {
        if ("icon" in item) {
          const Icon = ICONS[item.icon];
          return (
            <SegmentedControlItem key={item.value} value={item.value} aria-label={item.label}>
              <Icon size={16} />
            </SegmentedControlItem>
          );
        }
        return (
          <SegmentedControlItem key={item.value} value={item.value}>
            {item.label}
          </SegmentedControlItem>
        );
      })}
    </SegmentedControl>
  );
}
