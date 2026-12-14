"use client";

import * as React from "react";
import { Rating } from "@/registry/consort/components/rating";
import type { PlaygroundState } from "@/registry/examples/types";

const WORDS = ["Not rated yet", "Terrible", "Poor", "Okay", "Good", "Excellent"];

/** Rating a stay: a word says what each rating means. */
export function RatingDemo({ state }: { state: PlaygroundState }) {
  const [value, setValue] = React.useState(4);
  const step = state.step === "half" ? 0.5 : 1;
  return (
    <div className="flex flex-col items-center gap-3">
      <p id="rating-demo-label" className="text-sm font-medium text-consort-fg">
        How was your stay?
      </p>
      <Rating
        key={state.step}
        aria-labelledby="rating-demo-label"
        value={value}
        onValueChange={setValue}
        step={step}
      />
      <p className="font-consort-accent text-xs text-consort-fg-subtle tabular-nums" aria-hidden>
        {value > 0 ? `${value} · ${WORDS[Math.ceil(value)]}` : WORDS[0]}
      </p>
    </div>
  );
}
