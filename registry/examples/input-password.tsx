"use client";

import { Input } from "@/registry/consort/components/input";
import { Field, FieldLabel } from "@/registry/consort/ui/field";

export default function InputPassword() {
  return (
    <Field className="w-72">
      <FieldLabel>Password</FieldLabel>
      <Input type="password" autoComplete="current-password" />
    </Field>
  );
}
