"use client";

import { FolderPlus, Plus } from "@neume-icons/react";
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateTitle,
} from "@/registry/consort/components/empty-state";
import { Button } from "@/registry/consort/ui/button";
import type { PlaygroundState } from "@/registry/examples/types";

export function EmptyStateDemo({ state }: { state: PlaygroundState }) {
  return (
    <EmptyState icon={state.icon === "off" ? undefined : <FolderPlus />}>
      <EmptyStateTitle>No projects yet</EmptyStateTitle>
      <EmptyStateDescription>
        A project holds your files, your team and their history. Create one to get started.
      </EmptyStateDescription>
      {state.actions !== "none" && (
        <EmptyStateActions>
          <Button variant="primary" iconStart={<Plus />}>
            New project
          </Button>
          {state.actions === "two" && <Button>Import</Button>}
        </EmptyStateActions>
      )}
    </EmptyState>
  );
}
