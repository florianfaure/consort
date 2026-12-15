"use client";

import * as React from "react";
import { Mentions, type MentionTrigger } from "@/registry/consort/components/mentions";
import { Textarea } from "@/registry/consort/components/textarea";
import { Avatar } from "@/registry/consort/ui/avatar";

const PEOPLE: MentionTrigger = {
  char: "@",
  label: "People",
  items: ["Ada Moreau", "Bruno Lima", "Chloé Martin", "Dev Patel"].map((label) => ({
    value: label,
    label,
    avatar: <Avatar name={label} size="sm" />,
  })),
};

/** A comment box: mentions in a plain Textarea, with a value of its own. */
export default function MentionsTextarea() {
  const [value, setValue] = React.useState("Looks good to me, @Bruno Lima can you merge it?");
  return (
    <Mentions triggers={[PEOPLE]} className="w-full max-w-md">
      <Textarea
        aria-label="Comment"
        placeholder="Leave a comment"
        rows={3}
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
    </Mentions>
  );
}
