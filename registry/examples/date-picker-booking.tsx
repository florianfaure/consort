"use client";

import * as React from "react";
import { DateRangePicker } from "@/registry/consort/components/date-picker";
import { fromISODate, toISODate, type DateRange } from "@/registry/consort/lib/dates";

/** Today, once the page is in the browser: a page built ahead of time doesn't know the day. */
const noSubscription = () => () => {};
function useToday() {
  const key = React.useSyncExternalStore(
    noSubscription,
    () => toISODate(new Date()),
    () => null,
  );
  return key ? fromISODate(key) : null;
}

/** A stay: no arrival in the past, the nights counted as the range is picked. */
export default function DatePickerBooking() {
  const today = useToday();
  const [stay, setStay] = React.useState<DateRange | null>(null);
  const nights =
    stay?.start && stay.end
      ? Math.round((stay.end.getTime() - stay.start.getTime()) / 86_400_000)
      : null;
  return (
    <div className="flex w-80 flex-col gap-2">
      <span id="date-picker-booking-label" className="text-sm font-medium text-consort-fg">
        Check-in and check-out
      </span>
      <DateRangePicker
        aria-labelledby="date-picker-booking-label"
        value={stay}
        onValueChange={setStay}
        min={today}
      />
      <p className="text-sm text-consort-fg-muted" aria-live="polite">
        {nights === null
          ? "Arrivals from today."
          : nights > 0
            ? `${nights} ${nights === 1 ? "night" : "nights"}`
            : "Check out at least a day after you check in."}
      </p>
    </div>
  );
}
