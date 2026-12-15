import type { Playground } from "@/registry/examples/types";

export const preferencesPlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import { Preferences } from "@/components/preferences";

<Preferences />`;
  },
};
