"use client";

import { InlineEdit } from "@/registry/consort/components/inline-edit";

/** Waits a moment, as a save to a server would. */
const save = () => new Promise((resolve) => setTimeout(resolve, 800));

export function InlineEditDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <p className="text-xs text-consort-fg-muted">Projects / Launch</p>
      <h3 className="font-consort-accent text-2xl leading-8 text-consort-fg">
        <InlineEdit
          label="Title"
          placeholder="Untitled"
          defaultValue="Spring launch plan"
          validate={(title) => (title ? undefined : "A project needs a title")}
          onValueChange={save}
        />
      </h3>
      <div className="text-sm leading-6 text-consort-fg-muted">
        <InlineEdit
          label="Description"
          placeholder="Add a description"
          multiline
          defaultValue="Everything that ships on April 14: the new editor, the pricing page, and the launch post."
        />
      </div>
    </div>
  );
}
