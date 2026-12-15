import type { Playground } from "@/registry/examples/types";

export const assistantPlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import { Assistant } from "@/components/assistant";

<Assistant onAsk={(messages, { model, signal }) => streamAnswer(messages, model, signal)} />`;
  },
};
