"use client";

import { useState } from "react";
import { Calendar, Grid, Kanban, List } from "@neume-icons/react";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/registry/consort/components/segmented-control";

export default function SegmentedControlIcons() {
  const [view, setView] = useState("grid");

  return (
    <SegmentedControl value={view} onValueChange={setView} aria-label="View">
      <SegmentedControlItem value="list" aria-label="List">
        <List size={16} />
      </SegmentedControlItem>
      <SegmentedControlItem value="grid" aria-label="Grid">
        <Grid size={16} />
      </SegmentedControlItem>
      <SegmentedControlItem value="board" aria-label="Board">
        <Kanban size={16} />
      </SegmentedControlItem>
      <SegmentedControlItem value="calendar" aria-label="Calendar">
        <Calendar size={16} />
      </SegmentedControlItem>
    </SegmentedControl>
  );
}
