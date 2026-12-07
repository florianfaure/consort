"use client";

import * as React from "react";
import { Checkbox } from "@/registry/consort/components/checkbox";
import type { PlaygroundState } from "@/registry/examples/types";

export function CheckboxDemo({ state }: { state: PlaygroundState }) {
  // A fresh box when the knob changes, so it starts in the state the knob shows.
  return <Demo key={state.checked} state={state} />;
}

function Demo({ state }: { state: PlaygroundState }) {
  // Half-ticked until it is clicked: a click ticks it, as on a parent checkbox.
  const [mixed, setMixed] = React.useState(state.checked === "mixed");

  return (
    <Checkbox
      defaultChecked={state.checked === "on"}
      indeterminate={mixed}
      onCheckedChange={() => setMixed(false)}
      aria-invalid={state.state === "invalid" || undefined}
      disabled={state.state === "disabled"}
    >
      Email me about product updates
    </Checkbox>
  );
}
