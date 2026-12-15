"use client";

import * as React from "react";
import { Globe, ListChecks, Sparkles, WandSparkles } from "@neume-icons/react";
import { Composer } from "@/registry/consort/components/composer";
import {
  Mentions,
  findMentions,
  type MentionTrigger,
} from "@/registry/consort/components/mentions";
import { Avatar } from "@/registry/consort/ui/avatar";

const person = (value: string, label: string, description: string) => ({
  value,
  label,
  description,
  avatar: <Avatar name={label} src={`/avatars/${value}.svg`} size="sm" />,
});

const TRIGGERS: MentionTrigger[] = [
  {
    char: "@",
    label: "People",
    empty: "No one by that name",
    items: [
      person("ada", "Ada Moreau", "Design"),
      person("bruno", "Bruno Lima", "Engineering"),
      person("chloe", "Chloé Martin", "Product"),
      person("dev", "Dev Patel", "Engineering"),
      person("elena", "Elena Rossi", "Research"),
      person("felix", "Felix Wagner", "Marketing"),
    ],
  },
  {
    char: "/",
    label: "Commands",
    empty: "No such command",
    items: [
      {
        value: "summarize",
        label: "summarize",
        description: "Sum up the thread",
        icon: <Sparkles />,
      },
      {
        value: "todo",
        label: "todo",
        description: "Turn it into tasks",
        icon: <ListChecks />,
      },
      {
        value: "translate",
        label: "translate",
        description: "Into another language",
        icon: <Globe />,
      },
      {
        value: "polish",
        label: "polish",
        description: "Rewrite it more clearly",
        icon: <WandSparkles />,
      },
    ],
  },
];

/** A message with its mentions set in the stronger weight. */
function Written({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  let from = 0;
  findMentions(text, TRIGGERS).forEach((mention, index) => {
    parts.push(text.slice(from, mention.start));
    parts.push(
      <strong key={index} className="font-semibold">
        {text.slice(mention.start, mention.end)}
      </strong>,
    );
    from = mention.end;
  });
  parts.push(text.slice(from));
  return <>{parts}</>;
}

export function MentionsDemo() {
  const [sent, setSent] = React.useState<string[]>([]);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      {sent.map((text, index) => (
        <p
          key={index}
          className="self-end rounded-consort-lg rounded-ee-consort-xs bg-consort-bg-inverse px-3 py-2 text-sm whitespace-pre-wrap text-consort-fg-inverse"
        >
          <Written text={text} />
        </p>
      ))}
      <Mentions triggers={TRIGGERS}>
        <Composer
          placeholder="Write a message, @ to mention, / for a command"
          onSend={({ text }) => text && setSent((all) => [...all, text])}
        />
      </Mentions>
    </div>
  );
}
