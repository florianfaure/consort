"use client";

import { Calendar } from "@/registry/consort/components/calendar";
import type { PlaygroundState } from "@/registry/examples/types";

export function CalendarDemo({ state }: { state: PlaygroundState }) {
  return state.mode === "range" ? (
    <Calendar key="range" mode="range" locale={state.locale} />
  ) : (
    <Calendar key="single" locale={state.locale} />
  );
}
