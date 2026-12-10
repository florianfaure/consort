"use client";

import { Pin, PinSolid, Star, StarSolid } from "@neume-icons/react";
import { Toggle } from "@/registry/consort/components/toggle";
import type { PlaygroundState } from "@/registry/examples/types";

export function ToggleDemo({ state }: { state: PlaygroundState }) {
  const size = state.size === "sm" ? "sm" : "md";
  const variant = state.variant === "inverse" ? "inverse" : "muted";
  if (state.content === "words") {
    return (
      <Toggle size={size} variant={variant} iconStart={<Pin />} pressedIcon={<PinSolid />}>
        Pin
      </Toggle>
    );
  }
  return (
    <Toggle
      size={size}
      variant={variant}
      icon={<Star />}
      pressedIcon={<StarSolid />}
      label="Star"
      shortcut="S"
    />
  );
}
