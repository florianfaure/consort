"use client";

import { useId } from "react";
import { Tooltip } from "@/registry/consort/components/tooltip";

export default function TooltipDescription() {
  const id = useId();
  return (
    <Tooltip
      label="Keeps the last 30 days of versions. Older ones are deleted for good."
      descriptionId={id}
      delay="long"
      side="right"
    >
      <button
        type="button"
        aria-describedby={id}
        className="h-8 rounded-full bg-consort-bg-muted px-3 text-sm text-consort-fg focus-visible:outline-2 focus-visible:outline-consort-ring"
      >
        Version history
      </button>
    </Tooltip>
  );
}
