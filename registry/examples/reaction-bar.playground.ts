import type { Playground } from "@/registry/examples/types";

export const reactionBarPlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import { ReactionBar, Reactions } from "@/components/reaction-bar";

<ReactionBar onSelect={react} selected={mine} />
<Reactions reactions={reactions} onToggle={react} />`;
  },
};
