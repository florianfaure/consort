"use client";

import * as React from "react";
import { CodeFrame } from "@/app/_site/code-frame";
import { EXAMPLES } from "@/registry/examples/demos";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/registry/consort/components/segmented-control";

export function ExampleView({ name, code, html }: { name: string; code: string; html: string }) {
  const [tab, setTab] = React.useState("preview");
  const Example = EXAMPLES[name];

  return (
    <div className="not-prose overflow-hidden rounded-consort-xl shadow-[inset_0_0_0_1px_var(--consort-border)]">
      <div className="px-3 pt-3">
        <SegmentedControl aria-label="View" size="sm" value={tab} onValueChange={setTab}>
          <SegmentedControlItem value="preview">Preview</SegmentedControlItem>
          <SegmentedControlItem value="code">Code</SegmentedControlItem>
        </SegmentedControl>
      </div>
      {tab === "preview" ? (
        <div className="playground-stage grid min-h-48 place-items-center px-6 py-10">
          <Example />
        </div>
      ) : (
        <div className="p-3">
          <CodeFrame html={html} code={code} className="min-h-[168px]" />
        </div>
      )}
    </div>
  );
}
