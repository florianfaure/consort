"use client";

import { Textarea } from "@/registry/consort/components/textarea";
import { Field, FieldError, FieldLabel } from "@/registry/consort/ui/field";

export default function TextareaInvalid() {
  return (
    <Field invalid className="w-80 max-w-full">
      <FieldLabel>Steps to reproduce</FieldLabel>
      <Textarea defaultValue="It crashes." />
      <FieldError>Describe what you did, step by step, so we can do it again.</FieldError>
    </Field>
  );
}
