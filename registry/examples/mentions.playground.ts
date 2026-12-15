import type { Playground } from "@/registry/examples/types";

export const mentionsPlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import { Composer } from "@/components/composer";
import { Mentions } from "@/components/mentions";

<Mentions triggers={[{ char: "@", label: "People", items: people }]}>
  <Composer onSend={({ text }) => send(text)} />
</Mentions>`;
  },
};
