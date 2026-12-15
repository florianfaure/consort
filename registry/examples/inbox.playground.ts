import type { Playground } from "@/registry/examples/types";

export const inboxPlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import { Inbox } from "@/components/inbox";

<Inbox />`;
  },
};
