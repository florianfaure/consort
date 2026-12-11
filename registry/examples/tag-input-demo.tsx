"use client";

import { TagInput } from "@/registry/consort/components/tag-input";
import { Field, FieldDescription, FieldLabel } from "@/registry/consort/ui/field";
import type { PlaygroundState } from "@/registry/examples/types";

export function TagInputDemo({ state }: { state: PlaygroundState }) {
  return (
    <Field className="w-full max-w-sm" disabled={state.state === "disabled"}>
      <FieldLabel>Topics</FieldLabel>
      <TagInput
        size={state.size === "sm" ? "sm" : "md"}
        defaultValue={["Design", "Motion", "React"]}
        placeholder="Add a topic"
      />
      <FieldDescription>Press Enter or type a comma to add one.</FieldDescription>
    </Field>
  );
}
