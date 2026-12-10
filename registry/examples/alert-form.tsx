"use client";

import * as React from "react";
import { Alert, AlertDescription, AlertTitle } from "@/registry/consort/components/alert";
import { Input } from "@/registry/consort/components/input";
import { Button } from "@/registry/consort/ui/button";
import { Field, FieldLabel } from "@/registry/consort/ui/field";

/**
 * A sign-in that fails: the error rises in above the form and is announced. It can be dismissed,
 * and the form slides back up into the space it held.
 */
export default function AlertForm() {
  const [failed, setFailed] = React.useState(0);
  return (
    <form
      className="flex w-72 flex-col"
      onSubmit={(event) => {
        event.preventDefault();
        setFailed((count) => count + 1);
      }}
    >
      {failed > 0 && (
        // Spaced with a margin, inside the space that opens and closes, not with the form's gap.
        <Alert key={failed} tone="negative" onDismiss={() => setFailed(0)} className="mb-3">
          <AlertTitle>Couldn&apos;t sign you in</AlertTitle>
          <AlertDescription>Check your email and password, then try again.</AlertDescription>
        </Alert>
      )}
      <div className="flex flex-col gap-3">
        <Field>
          <FieldLabel>Email</FieldLabel>
          <Input type="email" defaultValue="ada@example.com" />
        </Field>
        <Field>
          <FieldLabel>Password</FieldLabel>
          <Input type="password" defaultValue="analytical" />
        </Field>
        <Button type="submit" variant="primary">
          Sign in
        </Button>
      </div>
    </form>
  );
}
