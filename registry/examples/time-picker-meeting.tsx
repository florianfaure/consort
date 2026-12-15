"use client";

import * as React from "react";
import { TimePicker } from "@/registry/consort/components/time-picker";

const minutesOf = (time: string | null) => {
  if (!time) return null;
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

/** A meeting by the quarter hour: its length counted as the times are picked. */
export default function TimePickerMeeting() {
  const [start, setStart] = React.useState<string | null>("14:00");
  const [end, setEnd] = React.useState<string | null>("15:30");
  const from = minutesOf(start);
  const to = minutesOf(end);
  const length = from !== null && to !== null ? to - from : null;
  const invalid = length !== null && length <= 0;

  return (
    <div className="flex w-96 flex-col gap-2">
      <div className="flex items-end gap-3">
        <div className="flex flex-1 flex-col gap-2">
          <span id="meeting-start" className="text-sm font-medium text-consort-fg">
            Starts
          </span>
          <TimePicker
            aria-labelledby="meeting-start"
            value={start}
            onValueChange={setStart}
            minuteStep={15}
          />
        </div>
        <div className="flex flex-1 flex-col gap-2">
          <span id="meeting-end" className="text-sm font-medium text-consort-fg">
            Ends
          </span>
          <TimePicker
            aria-labelledby="meeting-end"
            aria-invalid={invalid || undefined}
            value={end}
            onValueChange={setEnd}
            minuteStep={15}
          />
        </div>
      </div>
      <p
        className={invalid ? "text-sm text-consort-fg-negative" : "text-sm text-consort-fg-muted"}
        aria-live="polite"
      >
        {length === null
          ? "Pick both times."
          : invalid
            ? "It ends before it starts."
            : `${Math.floor(length / 60) ? `${Math.floor(length / 60)} h ` : ""}${length % 60 ? `${length % 60} min` : ""}`.trim()}
      </p>
    </div>
  );
}
