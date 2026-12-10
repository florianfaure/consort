"use client";

import { Input } from "@/registry/consort/components/input";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/registry/consort/ui/field";
import type { PlaygroundState } from "@/registry/examples/types";

export function FieldDemo({ state }: { state: PlaygroundState }) {
  return (
    <Field
      invalid={state.state === "invalid"}
      disabled={state.state === "disabled"}
      className="w-72 max-w-full"
    >
      <FieldLabel>Username</FieldLabel>
      <Input defaultValue="ada-lovelace" />
      {state.description === "on" && (
        <FieldDescription>Your address will be consort.dev/ada-lovelace.</FieldDescription>
      )}
      <FieldError>This username is taken. Try another one.</FieldError>
    </Field>
  );
}
