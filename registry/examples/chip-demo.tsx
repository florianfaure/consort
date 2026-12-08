"use client";

import * as React from "react";
import { Chip, ChipRemove, type ChipProps } from "@/registry/consort/ui/chip";
import type { PlaygroundState } from "@/registry/examples/types";

const initial = ["Design", "Accessibility", "Motion", "React"];

export function ChipDemo({ state }: { state: PlaygroundState }) {
  const [tags, setTags] = React.useState(initial);
  const list = React.useRef<HTMLDivElement>(null);
  // Removed with the keyboard, the focus moves to the next cross, or the one before.
  const remove = (index: number) => {
    setTags((current) => current.filter((_, i) => i !== index));
    requestAnimationFrame(() => {
      const crosses = list.current?.querySelectorAll<HTMLElement>("[data-slot=chip-remove]");
      if (crosses?.length) crosses[Math.min(index, crosses.length - 1)].focus();
    });
  };
  return (
    <div ref={list} className="flex max-w-xs flex-wrap items-center gap-1">
      {tags.map((tag, index) => (
        <Chip key={tag} size={state.size as ChipProps["size"]}>
          <span>{tag}</span>
          <ChipRemove label={`Remove ${tag}`} onClick={() => remove(index)} />
        </Chip>
      ))}
      {tags.length < initial.length && (
        <button
          type="button"
          onClick={() => setTags(initial)}
          className="ml-1 cursor-pointer rounded-consort-xs text-sm text-consort-fg-muted underline-offset-4 hover:text-consort-fg hover:underline focus-visible:outline-2 focus-visible:outline-consort-ring"
        >
          Reset
        </button>
      )}
    </div>
  );
}
