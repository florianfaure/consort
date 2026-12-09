"use client";

import { Tooltip } from "@/registry/consort/components/tooltip";
import { Button } from "@/registry/consort/ui/button";

const SIDES = ["top", "right", "bottom", "left"] as const;

export default function TooltipSides() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {SIDES.map((side) => (
        <Tooltip key={side} label={`On the ${side}`} side={side}>
          <Button size="sm" className="capitalize">
            {side}
          </Button>
        </Tooltip>
      ))}
    </div>
  );
}
