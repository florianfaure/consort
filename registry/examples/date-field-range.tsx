"use client";

import * as React from "react";
import { DateRangeField } from "@/registry/consort/components/date-field";
import type { DateRange } from "@/registry/consort/lib/dates";

/** A leave request: a first and a last day, typed. The field turns red if they're the wrong way round. */
export default function DateFieldRange() {
  const [range, setRange] = React.useState<DateRange | null>(null);
  const days =
    range?.start && range.end
      ? Math.round((range.end.getTime() - range.start.getTime()) / 86_400_000) + 1
      : null;
  return (
    <div className="flex w-80 flex-col gap-2">
      <span id="date-field-range-label" className="text-sm font-medium text-consort-fg">
        Time off
      </span>
      <DateRangeField
        aria-labelledby="date-field-range-label"
        locale="en-GB"
        value={range}
        onValueChange={setRange}
      />
      <p className="text-sm text-consort-fg-muted" aria-live="polite">
        {days === null
          ? "From the first day to the last, both included."
          : days > 0
            ? `${days} ${days === 1 ? "day" : "days"} off`
            : "The last day comes before the first."}
      </p>
    </div>
  );
}
