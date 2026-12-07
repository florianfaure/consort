"use client";

import { Textarea } from "@/registry/consort/components/textarea";

const NOTE = `Kickoff with the design team on Monday.

- Agree on the scope for the first release
- Pick the three screens to prototype
- Share the research notes before Thursday`;

export default function TextareaGrow() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-2">
      <label htmlFor="textarea-grow" className="text-sm font-medium text-consort-fg">
        Notes
      </label>
      <Textarea id="textarea-grow" defaultValue={NOTE} rows={2} maxRows={6} />
    </div>
  );
}
