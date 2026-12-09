"use client";

import { NumberField } from "@/registry/consort/components/number-field";
import type { PlaygroundState } from "@/registry/examples/types";

export function NumberFieldDemo({ state }: { state: PlaygroundState }) {
  const size = state.size === "sm" ? "sm" : "md";
  return (
    <NumberField
      key={size}
      size={size}
      label={state.label === "off" ? undefined : "Quantity"}
      aria-label="Quantity"
      defaultValue={8}
      min={0}
      max={999}
      className={size === "sm" ? "w-32" : "w-40"}
    />
  );
}
