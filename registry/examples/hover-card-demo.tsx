"use client";

import { Avatar } from "@/registry/consort/ui/avatar";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  type HoverCardContentProps,
} from "@/registry/consort/components/hover-card";
import type { PlaygroundState } from "@/registry/examples/types";

export function HoverCardDemo({ state }: { state: PlaygroundState }) {
  return (
    <p className="text-sm text-consort-fg-muted">
      Designed by{" "}
      <HoverCard>
        <HoverCardTrigger href="#mira">@mira</HoverCardTrigger>
        <HoverCardContent side={state.side as HoverCardContentProps["side"]}>
          <div className="flex items-start gap-3">
            <Avatar name="Mira Okafor" size="lg" />
            <div className="min-w-0">
              <p className="font-consort-accent text-base leading-6 text-consort-fg">Mira Okafor</p>
              <p className="text-consort-fg-muted">@mira</p>
            </div>
          </div>
          <p className="mt-3 text-pretty text-consort-fg">
            Draws interfaces and the icons in them. Lately, pixel fonts and springs.
          </p>
          <p className="mt-3 flex gap-4 text-consort-fg-muted">
            <span>
              <span className="font-medium text-consort-fg tabular-nums">128</span> following
            </span>
            <span>
              <span className="font-medium text-consort-fg tabular-nums">2,409</span> followers
            </span>
          </p>
        </HoverCardContent>
      </HoverCard>
      , with type set in Pixelify Sans.
    </p>
  );
}
