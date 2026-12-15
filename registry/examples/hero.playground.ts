import type { Playground } from "@/registry/examples/types";

export const heroPlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import { Hero } from "@/components/hero";

<Hero />`;
  },
};
