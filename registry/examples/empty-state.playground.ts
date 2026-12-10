import type { Playground } from "@/registry/examples/types";

export const emptyStatePlayground: Playground = {
  knobs: [
    {
      key: "icon",
      label: "Icon",
      options: [
        { value: "on", label: "On" },
        { value: "off", label: "Off" },
      ],
    },
    {
      key: "actions",
      label: "Actions",
      options: [
        { value: "none", label: "None" },
        { value: "one", label: "One" },
        { value: "two", label: "Two" },
      ],
    },
  ],
  defaults: { icon: "on", actions: "one" },
  code(state) {
    const icon = state.icon === "off" ? "" : " icon={<FolderPlus />}";
    const actions =
      state.actions === "none"
        ? ""
        : `
  <EmptyStateActions>
    <Button variant="primary" iconStart={<Plus />}>
      New project
    </Button>${state.actions === "two" ? "\n    <Button>Import</Button>" : ""}
  </EmptyStateActions>`;
    return `import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateTitle,
} from "@/components/empty-state";
import { Button } from "@/components/ui/button";

<EmptyState${icon}>
  <EmptyStateTitle>No projects yet</EmptyStateTitle>
  <EmptyStateDescription>
    A project holds your files, your team and their history. Create one to get started.
  </EmptyStateDescription>${actions}
</EmptyState>`;
  },
};
