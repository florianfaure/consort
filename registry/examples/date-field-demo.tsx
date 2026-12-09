"use client";

import { DateField } from "@/registry/consort/components/date-field";
import type { PlaygroundState } from "@/registry/examples/types";

export function DateFieldDemo({ state }: { state: PlaygroundState }) {
  return (
    <div className="flex w-56 flex-col gap-2">
      <span id="date-field-demo-label" className="text-sm font-medium text-consort-fg">
        Date of birth
      </span>
      <DateField
        // A fresh field when the language changes: its segments change order.
        key={state.locale}
        aria-labelledby="date-field-demo-label"
        size={state.size === "sm" ? "sm" : "md"}
        locale={state.locale}
        disabled={state.state === "disabled"}
      />
    </div>
  );
}
