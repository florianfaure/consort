import type { Playground } from "@/registry/examples/types";

export const pricingPlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import { Pricing } from "@/components/pricing";

<Pricing />`;
  },
};
