"use client";

import * as React from "react";
import { Paperclip, Smile } from "@neume-icons/react";
import { Textarea } from "@/registry/consort/components/textarea";
import { Button } from "@/registry/consort/ui/button";
import { Kbd } from "@/registry/consort/ui/kbd";

export default function TextareaComposer() {
  const [reply, setReply] = React.useState("");
  const [sent, setSent] = React.useState<string[]>([]);

  const send = (event: React.FormEvent) => {
    event.preventDefault();
    if (!reply.trim()) return;
    setSent([...sent, reply.trim()]);
    setReply("");
  };

  return (
    <form onSubmit={send} className="flex w-96 max-w-full flex-col gap-3">
      {sent.map((message, index) => (
        <p
          key={index}
          className="self-end rounded-consort-md bg-consort-bg-muted px-3 py-2 text-sm whitespace-pre-wrap text-consort-fg"
        >
          {message}
        </p>
      ))}
      <Textarea
        aria-label="Reply"
        placeholder="Write a reply"
        rows={2}
        resizable={false}
        value={reply}
        onChange={(event) => setReply(event.target.value)}
        // ⌘ or Ctrl and Enter sends; Enter alone starts a new line.
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
            event.preventDefault();
            event.currentTarget.form?.requestSubmit();
          }
        }}
        footer={
          <>
            <Button variant="ghost" size="sm" icon={<Paperclip />} label="Attach a file" />
            <Button variant="ghost" size="sm" icon={<Smile />} label="Add an emoji" />
            <Kbd className="ml-auto">⌘↵</Kbd>
            <Button type="submit" variant="primary" size="sm" disabled={!reply.trim()}>
              Send
            </Button>
          </>
        }
      />
    </form>
  );
}
