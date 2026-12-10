"use client";

import { Input } from "@/registry/consort/components/input";
import { Field, FieldLabel } from "@/registry/consort/ui/field";

export default function InputCopy() {
  return (
    <Field className="w-80">
      <FieldLabel>Invite link</FieldLabel>
      <Input defaultValue="https://example.com/invite/7f3k9q" readOnly copyable />
    </Field>
  );
}
