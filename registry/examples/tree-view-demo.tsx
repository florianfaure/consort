"use client";

import * as React from "react";
import { Braces, FileCode, FileImage, FileText, Folder, FolderOpen } from "@neume-icons/react";
import { TreeView, TreeViewItem } from "@/registry/consort/components/tree-view";
import type { PlaygroundState } from "@/registry/examples/types";

export function TreeViewDemo({ state }: { state: PlaygroundState }) {
  const [expanded, setExpanded] = React.useState<string[]>(["app", "components"]);
  // A folder shows open while its files do.
  const folder = (value: string) => (expanded.includes(value) ? <FolderOpen /> : <Folder />);
  return (
    <div className="w-full max-w-72 rounded-consort-xl border border-consort-border bg-consort-bg p-2">
      <TreeView
        key={state.selection}
        aria-label="Files"
        multiple={state.selection === "multiple"}
        expanded={expanded}
        onExpandedChange={setExpanded}
        defaultSelected={["sidebar.tsx"]}
      >
        <TreeViewItem value="app" label="app" icon={folder("app")}>
          <TreeViewItem value="layout.tsx" label="layout.tsx" icon={<FileCode />} />
          <TreeViewItem value="page.tsx" label="page.tsx" icon={<FileCode />} />
        </TreeViewItem>
        <TreeViewItem value="components" label="components" icon={folder("components")}>
          <TreeViewItem value="ui" label="ui" icon={folder("ui")}>
            <TreeViewItem value="button.tsx" label="button.tsx" icon={<FileCode />} />
            <TreeViewItem value="kbd.tsx" label="kbd.tsx" icon={<FileCode />} />
          </TreeViewItem>
          <TreeViewItem value="sidebar.tsx" label="sidebar.tsx" icon={<FileCode />} badge="M" />
          <TreeViewItem value="tree-view.tsx" label="tree-view.tsx" icon={<FileCode />} badge="A" />
        </TreeViewItem>
        <TreeViewItem value="lib" label="lib" icon={folder("lib")}>
          <TreeViewItem value="utils.ts" label="utils.ts" icon={<FileCode />} />
        </TreeViewItem>
        <TreeViewItem value="public" label="public" icon={folder("public")}>
          <TreeViewItem value="logo.svg" label="logo.svg" icon={<FileImage />} />
        </TreeViewItem>
        <TreeViewItem value="package.json" label="package.json" icon={<Braces />} />
        <TreeViewItem value="README.md" label="README.md" icon={<FileText />} />
      </TreeView>
    </div>
  );
}
