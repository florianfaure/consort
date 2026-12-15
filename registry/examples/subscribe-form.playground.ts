import type { Playground } from "@/registry/examples/types";

export const subscribeFormPlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import { SubscribeForm } from "@/components/subscribe-form";

<SubscribeForm onSubscribe={(email) => subscribe(email)} />`;
  },
};
