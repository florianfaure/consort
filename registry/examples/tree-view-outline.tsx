"use client";

import * as React from "react";
import { Button } from "@/registry/consort/ui/button";
import { TreeView, TreeViewItem } from "@/registry/consort/components/tree-view";

const OUTLINE = [
  {
    value: "start",
    label: "Getting started",
    children: ["Installation", "Your first project", "Deploying"],
  },
  { value: "guides", label: "Guides", children: ["Authentication", "Payments", "Webhooks"] },
  { value: "reference", label: "Reference", children: ["API", "CLI", "Errors"] },
];
const BRANCHES = OUTLINE.map((section) => section.value);

/** A book's outline, whose sections open and close all at once from two buttons. */
export default function TreeViewOutline() {
  const [expanded, setExpanded] = React.useState<string[]>(["start"]);
  const [selected, setSelected] = React.useState<string[]>(["Your first project"]);
  return (
    <div className="flex w-full max-w-72 flex-col gap-3">
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" onClick={() => setExpanded(BRANCHES)}>
          Expand all
        </Button>
        <Button variant="secondary" size="sm" onClick={() => setExpanded([])}>
          Collapse all
        </Button>
      </div>
      <TreeView
        aria-label="Outline"
        expanded={expanded}
        onExpandedChange={setExpanded}
        selected={selected}
        onSelectedChange={setSelected}
      >
        {OUTLINE.map((section) => (
          <TreeViewItem key={section.value} value={section.value} label={section.label}>
            {section.children.map((page) => (
              <TreeViewItem key={page} value={page} label={page} />
            ))}
          </TreeViewItem>
        ))}
      </TreeView>
      <p className="text-sm text-consort-fg-subtle">
        Reading: <span className="text-consort-fg">{selected[0] ?? "nothing"}</span>
      </p>
    </div>
  );
}
