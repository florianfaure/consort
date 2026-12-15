"use client";

import * as React from "react";
import { Composer, type ComposerMessage } from "@/registry/consort/components/composer";

export function ComposerDemo() {
  const [sent, setSent] = React.useState<ComposerMessage[]>([]);
  const [replying, setReplying] = React.useState(true);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      {sent.map((message, index) => (
        <div
          key={index}
          className="self-end rounded-consort-lg rounded-ee-consort-xs bg-consort-bg-inverse px-3 py-2 text-sm whitespace-pre-wrap text-consort-fg-inverse"
        >
          {message.text}
          {message.files.length > 0 && (
            <span className="block text-xs opacity-70">
              {message.files.map((file) => file.name).join(", ")}
            </span>
          )}
        </div>
      ))}
      <Composer
        onSend={(message) => {
          setSent((all) => [...all, message]);
          setReplying(false);
        }}
        replyTo={
          replying ? { author: "Ada", text: "Can you check the tabs spec before tomorrow?" } : null
        }
        onCancelReply={() => setReplying(false)}
      />
    </div>
  );
}
