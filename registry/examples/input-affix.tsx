"use client";

import * as React from "react";
import { Input } from "@/registry/consort/components/input";
import { Field, FieldLabel } from "@/registry/consort/ui/field";

/** Lowercase letters, digits and dashes: what a URL takes, as it is typed. */
const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9-]/g, "-");

export default function InputAffix() {
  const [path, setPath] = React.useState("");
  const [subdomain, setSubdomain] = React.useState("");

  return (
    <div className="flex w-80 flex-col gap-5">
      <Field>
        <FieldLabel>Workspace URL</FieldLabel>
        <Input
          prefix="example.com/"
          placeholder="your-team"
          value={path}
          onValueChange={(value) => setPath(slugify(value))}
          autoComplete="off"
          spellCheck={false}
        />
      </Field>
      <Field>
        <FieldLabel>Subdomain</FieldLabel>
        <Input
          suffix=".example.com"
          placeholder="your-team"
          value={subdomain}
          onValueChange={(value) => setSubdomain(slugify(value))}
          autoComplete="off"
          spellCheck={false}
        />
      </Field>
    </div>
  );
}
