"use client";

import { ArrowRight, Check, Settings } from "@neume-icons/react";
import { Button, type ButtonProps } from "@/registry/consort/ui/button";
import type { PlaygroundState } from "@/registry/examples/types";

export function ButtonDemo({ state }: { state: PlaygroundState }) {
  const variant = state.variant as ButtonProps["variant"];
  const size = state.size as ButtonProps["size"];

  switch (state.icon) {
    case "start":
      return (
        <Button variant={variant} size={size} iconStart={<Check />}>
          Save changes
        </Button>
      );
    case "end":
      return (
        <Button variant={variant} size={size} iconEnd={<ArrowRight />}>
          Continue
        </Button>
      );
    case "only":
      return <Button variant={variant} size={size} icon={<Settings />} label="Settings" />;
    default:
      return (
        <Button variant={variant} size={size}>
          Save changes
        </Button>
      );
  }
}
