"use client";

import { Slider } from "@/registry/consort/components/slider";
import type { PlaygroundState } from "@/registry/examples/types";

export function SliderDemo({ state }: { state: PlaygroundState }) {
  const range = state.kind === "range";
  const stepped = state.step === "10";
  return (
    <Slider
      // A fresh slider when the kind changes: one thumb or two.
      key={state.kind}
      className="w-72 max-w-full"
      label={state.label === "on" ? (range ? "Range" : "Volume") : undefined}
      aria-label={state.label === "on" ? undefined : range ? "Range" : "Volume"}
      defaultValue={range ? [20, 70] : 40}
      step={stepped ? 10 : 1}
      disabled={state.state === "disabled"}
    />
  );
}
