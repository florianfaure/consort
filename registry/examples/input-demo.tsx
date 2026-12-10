"use client";

import { AtSign, Mail } from "@neume-icons/react";
import { Input, type InputProps } from "@/registry/consort/components/input";
import { Field, FieldLabel } from "@/registry/consort/ui/field";
import type { PlaygroundState } from "@/registry/examples/types";

export function InputDemo({ state }: { state: PlaygroundState }) {
  return (
    <Field className="w-72">
      <FieldLabel>Email</FieldLabel>
      <Input
        // A fresh field when the button changes, so the copy button has something to copy.
        key={state.button}
        type="email"
        placeholder="you@example.com"
        defaultValue={state.button === "copy" ? "ada@example.com" : undefined}
        size={state.size as InputProps["size"]}
        iconStart={state.icon === "start" ? <Mail /> : undefined}
        iconEnd={state.icon === "end" ? <AtSign /> : undefined}
        clearable={state.button === "clear"}
        copyable={state.button === "copy"}
        aria-invalid={state.state === "invalid" || undefined}
        disabled={state.state === "disabled"}
      />
    </Field>
  );
}
