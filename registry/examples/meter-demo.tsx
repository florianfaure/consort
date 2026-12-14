"use client";

import { Meter } from "@/registry/consort/components/meter";
import type { PlaygroundState } from "@/registry/examples/types";

/** How full the disk is, for each choice of the Usage knob, in GB of 50. */
const USAGE: Record<string, number> = { low: 18, high: 41, full: 48 };

export function MeterDemo({ state }: { state: PlaygroundState }) {
  const used = USAGE[state.usage] ?? USAGE.low;
  return (
    <Meter
      className="w-72 max-w-full"
      label={state.label === "on" ? "Storage" : undefined}
      aria-label={state.label === "on" ? undefined : "Storage"}
      value={used}
      max={50}
      // Less is better: past 35 GB it warns, past 45 GB it is nearly full.
      optimum={0}
      low={35}
      high={45}
      getAriaValueText={(_, value) => `${value} of 50 GB`}
    />
  );
}
