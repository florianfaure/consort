import type { Playground } from "@/registry/examples/types";

export const ratingPlayground: Playground = {
  knobs: [
    {
      key: "step",
      label: "Step",
      options: [
        { value: "whole", label: "Whole" },
        { value: "half", label: "Half" },
      ],
    },
  ],
  defaults: { step: "whole" },
  code(state) {
    const step = state.step === "half" ? "\n  step={0.5}" : "";
    return `import { Rating } from "@/components/rating";

const [value, setValue] = React.useState(4);

<Rating
  aria-label="How was your stay?"
  value={value}
  onValueChange={setValue}${step}
/>`;
  },
};
