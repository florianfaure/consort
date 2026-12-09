"use client";

import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/registry/consort/components/segmented-control";

export default function SegmentedControlFullWidth() {
  return (
    <div className="w-full max-w-sm">
      <SegmentedControl
        defaultValue="monthly"
        aria-label="Billing"
        variant="contrast"
        className="w-full"
      >
        <SegmentedControlItem value="monthly">Monthly</SegmentedControlItem>
        <SegmentedControlItem value="yearly">Yearly</SegmentedControlItem>
      </SegmentedControl>
    </div>
  );
}
