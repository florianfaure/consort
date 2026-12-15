import type { Playground } from "@/registry/examples/types";

export const soundsPlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import { playSound, setSounds } from "@/lib/sounds";

// Once, from a switch your people control:
setSounds({ enabled: true });

// On a gesture:
<button onClick={() => playSound("tap")}>Save</button>`;
  },
};
