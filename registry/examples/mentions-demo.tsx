"use client";

import * as React from "react";
import { Globe, ListChecks, Sparkles, WandSparkles } from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { Composer } from "@/registry/consort/components/composer";
import {
  MentionText,
  Mentions,
  type MentionItem,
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

/** What a card adds under a name: where the person is, or when the command ran. */
const STATUS: Record<string, string> = {
  ada: "Online",
  bruno: "Away until 2 pm",
  chloe: "Online",
  dev: "In a meeting",
  elena: "Online",
  felix: "Off today",
};

function details(item: MentionItem, trigger: MentionTrigger) {
  if (trigger.char === "/") {
    return <p className="text-xs text-consort-fg-muted">Ran by you, when this was sent.</p>;
  }
  const status = STATUS[item.value];
  return (
    <p className="flex items-center gap-1.5 text-xs text-consort-fg-muted">
      <span
        aria-hidden
        className={cn(
          "size-1.5 rounded-full",
          status === "Online" ? "bg-consort-positive" : "bg-consort-fg-subtle",
        )}
      />
      {status}
    </p>
  );
}

export function MentionsDemo() {
  const [sent, setSent] = React.useState<string[]>([
    "Morning @Elena Rossi, the interview notes are in. /summarize",
  ]);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      {sent.map((text, index) => (
        <p
          key={index}
          className="self-end rounded-consort-lg rounded-ee-consort-xs bg-consort-bg-inverse px-3 py-2 text-sm whitespace-pre-wrap text-consort-fg-inverse"
        >
          <MentionText text={text} triggers={TRIGGERS} details={details} />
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
