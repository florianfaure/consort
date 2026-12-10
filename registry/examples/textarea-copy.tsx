"use client";

import { Textarea } from "@/registry/consort/components/textarea";
import { Field, FieldLabel } from "@/registry/consort/ui/field";

const EMBED = `<iframe
  src="https://example.com/embed/7f3k9q"
  width="640"
  height="360"
  loading="lazy"
></iframe>`;

export default function TextareaCopy() {
  return (
    <Field className="w-96 max-w-full">
      <FieldLabel>Embed code</FieldLabel>
      <Textarea defaultValue={EMBED} readOnly copyable spellCheck={false} className="font-mono" />
    </Field>
  );
}
