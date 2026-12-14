"use client";

import { FileCode, Folder } from "@neume-icons/react";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/registry/consort/components/resizable";
import { TreeView, TreeViewItem } from "@/registry/consort/components/tree-view";

const CODE = [
  "export function App() {",
  "  return (",
  "    <Layout>",
  "      <Sidebar />",
  "      <Editor file={file} />",
  "    </Layout>",
  "  );",
  "}",
];

/** An editor: files beside the code, a terminal under it. The files and the terminal fold. */
export function ResizableDemo() {
  return (
    <div className="h-96 w-full max-w-3xl overflow-hidden rounded-consort-xl border border-consort-border bg-consort-bg">
      <ResizablePanelGroup>
        <ResizablePanel defaultSize={30} minSize={22} maxSize={45} collapsible>
          <div className="flex h-full flex-col gap-2 p-2">
            <p className="px-2 pt-1 font-consort-accent text-xs text-consort-fg-subtle">Files</p>
            <TreeView aria-label="Files" defaultExpanded={["src"]} defaultSelected={["app.tsx"]}>
              <TreeViewItem value="src" label="src" icon={<Folder />}>
                <TreeViewItem value="app.tsx" label="app.tsx" icon={<FileCode />} />
                <TreeViewItem value="editor.tsx" label="editor.tsx" icon={<FileCode />} />
                <TreeViewItem value="sidebar.tsx" label="sidebar.tsx" icon={<FileCode />} />
              </TreeViewItem>
              <TreeViewItem value="package.json" label="package.json" icon={<FileCode />} />
            </TreeView>
          </div>
        </ResizablePanel>
        <ResizableHandle aria-label="Resize the files" />
        <ResizablePanel>
          <ResizablePanelGroup orientation="vertical">
            <ResizablePanel defaultSize={65} minSize={30}>
              <pre className="h-full overflow-auto p-4 font-mono text-xs/6 text-consort-fg-muted">
                {CODE.map((line, index) => (
                  <div key={index} className="flex gap-4">
                    <span className="w-4 shrink-0 text-end text-consort-fg-subtle select-none">
                      {index + 1}
                    </span>
                    <span className="whitespace-pre">{line}</span>
                  </div>
                ))}
              </pre>
            </ResizablePanel>
            <ResizableHandle aria-label="Resize the terminal" />
            <ResizablePanel defaultSize={35} minSize={20} collapsible>
              <div className="flex h-full min-h-20 flex-col gap-1 bg-consort-bg-subtle p-4 font-mono text-xs/5 text-consort-fg-muted">
                <span>
                  <span className="text-consort-fg-subtle">$</span> npm run dev
                </span>
                <span className="text-consort-fg-positive">✓ Ready in 412 ms</span>
                <span className="text-consort-fg-subtle">Local: http://localhost:3000</span>
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
