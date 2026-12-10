"use client";

import { Input } from "@/registry/consort/components/input";
import { Field, FieldError, FieldLabel } from "@/registry/consort/ui/field";

export default function InputInvalid() {
  return (
    <Field invalid className="w-72">
      <FieldLabel>Username</FieldLabel>
      <Input defaultValue="ada lovelace" />
      <FieldError>Use letters, numbers and dashes, without spaces.</FieldError>
    </Field>
  );
}
