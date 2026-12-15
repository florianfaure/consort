import type { Playground } from "@/registry/examples/types";

export const featuresPlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import { Features } from "@/components/features";

<Features />`;
  },
};
