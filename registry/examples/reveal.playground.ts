import type { Playground } from "@/registry/examples/types";

export const revealPlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import { Reveal } from "@/components/reveal";

<Reveal>
  <FeatureCard />
</Reveal>`;
  },
};
