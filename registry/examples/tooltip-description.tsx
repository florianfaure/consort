"use client";

import { useId } from "react";
import { Tooltip } from "@/registry/consort/components/tooltip";
import { Button } from "@/registry/consort/ui/button";

export default function TooltipDescription() {
  const id = useId();
  return (
    <Tooltip
      label="Keeps the last 30 days of versions. Older ones are deleted for good."
      descriptionId={id}
      delay="long"
      side="right"
    >
      <Button size="sm" aria-describedby={id}>
        Version history
      </Button>
    </Tooltip>
  );
}
