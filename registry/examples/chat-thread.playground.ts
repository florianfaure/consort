import type { Playground } from "@/registry/examples/types";

export const chatThreadPlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import { ChatBubble, ChatGroup, ChatThread, ChatTyping } from "@/components/chat-thread";

<ChatThread aria-label="Chat with Ada" className="h-96">
  <ChatGroup author="Ada" avatar={<Avatar name="Ada Moreau" src={ada} size="sm" />} time="9:41">
    <ChatBubble>Morning! Did you see the new tabs?</ChatBubble>
    <ChatBubble reactions={reactions} onReact={react}>
      The underline stretches like a drop now.
    </ChatBubble>
  </ChatGroup>
  <ChatGroup side="end">
    <ChatBubble>I did. It feels alive.</ChatBubble>
  </ChatGroup>
  {typing && (
    <ChatGroup author="Ada" avatar={<Avatar name="Ada Moreau" src={ada} size="sm" />}>
      <ChatTyping />
    </ChatGroup>
  )}
</ChatThread>`;
  },
};
