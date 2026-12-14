import type { Playground } from "@/registry/examples/types";

export const resizablePlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/resizable";

<ResizablePanelGroup>
  <ResizablePanel defaultSize={30} minSize={22} maxSize={45} collapsible>
    <Files />
  </ResizablePanel>
  <ResizableHandle aria-label="Resize the files" />
  <ResizablePanel>
    <ResizablePanelGroup orientation="vertical">
      <ResizablePanel defaultSize={65} minSize={30}>
        <Code />
      </ResizablePanel>
      <ResizableHandle aria-label="Resize the terminal" />
      <ResizablePanel defaultSize={35} minSize={20} collapsible>
        <Terminal />
      </ResizablePanel>
    </ResizablePanelGroup>
  </ResizablePanel>
</ResizablePanelGroup>`;
  },
};
