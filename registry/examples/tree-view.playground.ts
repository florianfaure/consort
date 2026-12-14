import type { Playground } from "@/registry/examples/types";

export const treeViewPlayground: Playground = {
  knobs: [
    {
      key: "selection",
      label: "Selection",
      options: [
        { value: "single", label: "Single" },
        { value: "multiple", label: "Multiple" },
      ],
    },
  ],
  defaults: { selection: "single" },
  code(state) {
    const multiple = state.selection === "multiple" ? "\n  multiple" : "";
    return `import { TreeView, TreeViewItem } from "@/components/tree-view";

<TreeView
  aria-label="Files"${multiple}
  defaultExpanded={["app", "components"]}
  defaultSelected={["sidebar.tsx"]}
>
  <TreeViewItem value="app" label="app" icon={<Folder />}>
    <TreeViewItem value="layout.tsx" label="layout.tsx" icon={<FileCode />} />
    <TreeViewItem value="page.tsx" label="page.tsx" icon={<FileCode />} />
  </TreeViewItem>
  <TreeViewItem value="components" label="components" icon={<Folder />}>
    <TreeViewItem value="sidebar.tsx" label="sidebar.tsx" icon={<FileCode />} badge="M" />
    <TreeViewItem value="tree-view.tsx" label="tree-view.tsx" icon={<FileCode />} badge="A" />
  </TreeViewItem>
  <TreeViewItem value="package.json" label="package.json" icon={<Braces />} />
  <TreeViewItem value="README.md" label="README.md" icon={<FileText />} />
</TreeView>`;
  },
};
