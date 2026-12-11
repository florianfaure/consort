"use client";

import * as React from "react";
import { TagInput } from "@/registry/consort/components/tag-input";
import { Button } from "@/registry/consort/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/registry/consort/ui/field";

const MAX = 5;

/**
 * Up to five people to invite, held in state: the description counts them, and the button waits
 * for one. A list of addresses pasted in becomes its tags at once.
 */
export default function TagInputInvite() {
  const [emails, setEmails] = React.useState<string[]>(["ada@example.com"]);
  return (
    <form
      className="flex w-full max-w-sm flex-col gap-4"
      onSubmit={(event) => event.preventDefault()}
    >
      <Field>
        <FieldLabel>Invite people</FieldLabel>
        <TagInput
          value={emails}
          onValueChange={setEmails}
          max={MAX}
          type="email"
          placeholder="name@example.com"
        />
        <FieldDescription>
          Paste a list or add them one by one.{" "}
          <span className="font-consort-accent tabular-nums">
            {emails.length} of {MAX}
          </span>
        </FieldDescription>
      </Field>
      <Button type="submit" variant="primary" disabled={emails.length === 0} className="self-start">
        Send {emails.length === 1 ? "invite" : "invites"}
      </Button>
    </form>
  );
}
