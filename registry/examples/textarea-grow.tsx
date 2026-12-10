"use client";

import { Textarea } from "@/registry/consort/components/textarea";
import { Field, FieldLabel } from "@/registry/consort/ui/field";

const NOTE = `Kickoff with the design team on Monday.

- Agree on the scope for the first release
- Pick the three screens to prototype
- Share the research notes before Thursday`;

export default function TextareaGrow() {
  return (
    <Field className="w-80 max-w-full">
      <FieldLabel>Notes</FieldLabel>
      <Textarea defaultValue={NOTE} rows={2} maxRows={6} />
    </Field>
  );
}
