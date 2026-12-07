"use client";

import * as React from "react";
import { CodeFrame } from "@/app/_site/code-frame";
import { DEMOS } from "@/registry/examples/demos";
import { stateKey, type Knob, type PlaygroundState } from "@/registry/examples/types";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/registry/consort/components/segmented-control";

export function PlaygroundView({
  name,
  knobs,
  defaults,
  snippets,
}: {
  name: string;
  knobs: Knob[];
  defaults: PlaygroundState;
  snippets: Record<string, { code: string; html: string }>;
}) {
  const [tab, setTab] = React.useState("preview");
  const [state, setState] = React.useState(defaults);
  const Demo = DEMOS[name];
  const snippet = snippets[stateKey(knobs, state)];

  return (
    <div className="not-prose overflow-hidden rounded-consort-xl shadow-[inset_0_0_0_1px_var(--consort-border)]">
      <div className="flex items-center justify-between gap-3 px-3 pt-3">
        <SegmentedControl aria-label="View" size="sm" value={tab} onValueChange={setTab}>
          <SegmentedControlItem value="preview">Preview</SegmentedControlItem>
          <SegmentedControlItem value="code">Code</SegmentedControlItem>
        </SegmentedControl>
      </div>

      {tab === "preview" ? (
        <div className="playground-stage grid min-h-72 place-items-center px-6 py-12">
          <Demo state={state} />
        </div>
      ) : (
        <div className="p-3">
          <CodeFrame html={snippet.html} code={snippet.code} className="min-h-[264px]" />
        </div>
      )}

      {knobs.length > 0 && (
        <fieldset className="border-t border-consort-border px-4 py-3">
          <legend className="sr-only">Customize</legend>
          {/* One knob per row: labels in a column beside their controls, above them on a phone. */}
          <div className="grid grid-cols-1 gap-y-2 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:gap-x-4">
            {knobs.map((knob) => (
              <React.Fragment key={knob.key}>
                <span
                  id={`knob-${name}-${knob.key}`}
                  className="font-pixel text-xs text-consort-fg-subtle"
                >
                  {knob.label}
                </span>
                <SegmentedControl
                  aria-labelledby={`knob-${name}-${knob.key}`}
                  size="sm"
                  value={state[knob.key]}
                  onValueChange={(value) =>
                    setState((previous) => ({ ...previous, [knob.key]: value }))
                  }
                  className="justify-self-start"
                >
                  {knob.options.map((option) => (
                    <SegmentedControlItem key={option.value} value={option.value}>
                      {option.label}
                    </SegmentedControlItem>
                  ))}
                </SegmentedControl>
              </React.Fragment>
            ))}
          </div>
        </fieldset>
      )}
    </div>
  );
}
