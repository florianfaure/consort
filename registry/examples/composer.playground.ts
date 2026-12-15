import type { Playground } from "@/registry/examples/types";

export const composerPlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import { Composer } from "@/components/composer";

<Composer
  onSend={({ text, files }) => send(text, files)}
  replyTo={replyTo}
  onCancelReply={() => setReplyTo(null)}
/>`;
  },
};
