"use client";

import { DatePicker, DateRangePicker } from "@/registry/consort/components/date-picker";
import type { PlaygroundState } from "@/registry/examples/types";

export function DatePickerDemo({ state }: { state: PlaygroundState }) {
  const size = state.size === "sm" ? "sm" : "md";
  const range = state.mode === "range";
  return (
    <div className={range ? "flex w-80 flex-col gap-2" : "flex w-56 flex-col gap-2"}>
      <span id="date-picker-demo-label" className="text-sm font-medium text-consort-fg">
        {range ? "Trip" : "Due date"}
      </span>
      {range ? (
        <DateRangePicker aria-labelledby="date-picker-demo-label" size={size} />
      ) : (
        <DatePicker aria-labelledby="date-picker-demo-label" size={size} />
      )}
    </div>
  );
}
