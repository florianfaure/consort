"use client";

import * as React from "react";
import {
  ChatBubble,
  ChatDivider,
  ChatGroup,
  ChatThread,
  type ChatStatus,
} from "@/registry/consort/components/chat-thread";
import { Avatar } from "@/registry/consort/ui/avatar";

/** A support conversation to read back: reactions that only show, and a message that failed. */
export default function ChatThreadSupport() {
  const [status, setStatus] = React.useState<ChatStatus>("failed");
  const agent = <Avatar name="Bruno Lima" src="/avatars/bruno.svg" size="sm" />;
  return (
    <div className="w-full max-w-md overflow-hidden rounded-consort-xl bg-consort-bg shadow-[0_0_0_1px_var(--consort-border)]">
      <ChatThread aria-label="Support conversation" className="h-80">
        <ChatDivider>Yesterday</ChatDivider>
        <ChatGroup author="Bruno · Support" avatar={agent} time="16:10">
          <ChatBubble>Hi! Thanks for writing in.</ChatBubble>
          <ChatBubble messageId="version">
            Could you tell me which version of the theme you installed?
          </ChatBubble>
        </ChatGroup>
        <ChatGroup side="end" time="16:14">
          <ChatBubble
            replyTo={{
              messageId: "version",
              author: "Bruno",
              text: "Could you tell me which version of the theme you installed?",
            }}
          >
            The one from last week, through the CLI.
          </ChatBubble>
          <ChatBubble edited>The dark mode colours look washed out in my app.</ChatBubble>
        </ChatGroup>
        <ChatDivider>Today</ChatDivider>
        <ChatGroup author="Bruno · Support" avatar={agent} time="9:02">
          <ChatBubble>
            That release reads your shadcn/ui colours first. If your project defines --card, the
            raised surfaces take it.
          </ChatBubble>
          <ChatBubble reactions={[{ emoji: "👀", count: 1, by: ["you"], mine: true }]}>
            Try removing it, or set --consort-bg-raised yourself.
          </ChatBubble>
        </ChatGroup>
        <ChatGroup side="end" time="9:30">
          <ChatBubble
            status={status}
            onRetry={() => {
              setStatus("sending");
              window.setTimeout(() => setStatus("sent"), 900);
            }}
          >
            That was it. Thank you!
          </ChatBubble>
        </ChatGroup>
      </ChatThread>
    </div>
  );
}
