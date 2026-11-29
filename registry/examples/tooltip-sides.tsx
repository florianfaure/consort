"use client";

import { Tooltip } from "@/registry/consort/components/tooltip";

const SIDES = ["top", "right", "bottom", "left"] as const;

export default function TooltipSides() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {SIDES.map((side) => (
        <Tooltip key={side} label={`On the ${side}`} side={side}>
          <button
            type="button"
            className="h-8 rounded-full bg-consort-bg-muted px-3 text-sm text-consort-fg capitalize focus-visible:outline-2 focus-visible:outline-consort-ring"
          >
            {side}
          </button>
        </Tooltip>
      ))}
    </div>
  );
}
