"use client";

import { Grid, List } from "@neume-icons/react";
import { Toggle, ToggleGroup } from "@/registry/consort/components/toggle-group";

/** Filters as words, several on at once, and a view, in the inverse variant: the pressed ones stand out. */
export default function ToggleGroupWords() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <ToggleGroup
        multiple
        size="sm"
        variant="inverse"
        defaultValue={["open", "mine"]}
        aria-label="Filters"
      >
        <Toggle value="open">Open</Toggle>
        <Toggle value="mine">Mine</Toggle>
        <Toggle value="urgent">Urgent</Toggle>
      </ToggleGroup>
      <ToggleGroup size="sm" variant="inverse" defaultValue={["grid"]} aria-label="View">
        <Toggle value="grid" iconStart={<Grid />}>
          Grid
        </Toggle>
        <Toggle value="list" iconStart={<List />}>
          List
        </Toggle>
      </ToggleGroup>
    </div>
  );
}
