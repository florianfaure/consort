import type { Playground } from "@/registry/examples/types";

export const imageComparePlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import { ImageCompare } from "@/components/image-compare";

<ImageCompare
  label="Colour grade"
  className="aspect-video w-full max-w-xl"
  before={<img src="/meadow-raw.jpg" alt="The meadow, as shot" />}
  after={<img src="/meadow-graded.jpg" alt="The meadow, graded" />}
/>`;
  },
};
