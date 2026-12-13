"use client";

import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@/registry/consort/components/collapsible";
import { Switch } from "@/registry/consort/components/switch";
import type { PlaygroundState } from "@/registry/examples/types";

const OPTIONS = [
  {
    id: "drafts",
    title: "Keep drafts",
    description: "Save unsent messages for 30 days.",
    on: true,
  },
  {
    id: "receipts",
    title: "Read receipts",
    description: "Let people see when you've read their message.",
    on: false,
  },
];

export function CollapsibleDemo({ state }: { state: PlaygroundState }) {
  return (
    <Collapsible key={state.start} defaultOpen={state.start === "open"} className="w-80 max-w-full">
      <CollapsibleTrigger>Advanced options</CollapsibleTrigger>
      <CollapsiblePanel className="divide-y divide-consort-border px-3">
        {OPTIONS.map((option) => (
          <Switch
            key={option.id}
            size="sm"
            defaultChecked={option.on}
            aria-describedby={`${option.id}-description`}
            className="w-full flex-row-reverse justify-between py-3"
          >
            <span className="flex flex-col gap-0.5">
              <span>{option.title}</span>
              <span id={`${option.id}-description`} className="text-xs text-consort-fg-subtle">
                {option.description}
              </span>
            </span>
          </Switch>
        ))}
      </CollapsiblePanel>
    </Collapsible>
  );
}
