"use client";

import * as React from "react";
import { Calendar } from "@/registry/consort/components/calendar";

const format = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" });

/** Deliveries go out on weekdays: the weekends can't be picked. */
export default function CalendarWeekdays() {
  const [day, setDay] = React.useState<Date | null>(null);
  return (
    <div className="flex flex-col items-center gap-3">
      <Calendar
        value={day}
        onValueChange={setDay}
        isDateDisabled={(date) => date.getDay() === 0 || date.getDay() === 6}
      />
      <p className="text-sm text-consort-fg-muted" aria-live="polite">
        {day ? `Delivery on ${format.format(day)}` : "Pick a weekday for the delivery."}
      </p>
    </div>
  );
}
