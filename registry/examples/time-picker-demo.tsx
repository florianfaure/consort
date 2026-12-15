"use client";

import { TimePicker } from "@/registry/consort/components/time-picker";
import type { PlaygroundState } from "@/registry/examples/types";

export function TimePickerDemo({ state }: { state: PlaygroundState }) {
  const size = state.size === "sm" ? "sm" : "md";
  // The clock comes from the language: en-US counts to 12, en-GB to 24.
  const locale = state.clock === "24" ? "en-GB" : "en-US";
  return (
    <div className="flex w-48 flex-col gap-2">
      <span id="time-picker-demo-label" className="text-sm font-medium text-consort-fg">
        Start time
      </span>
      <TimePicker
        key={locale}
        aria-labelledby="time-picker-demo-label"
        defaultValue="09:30"
        locale={locale}
        size={size}
      />
    </div>
  );
}
