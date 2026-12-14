import type { Playground } from "@/registry/examples/types";

export const numberTickerPlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import { NumberTicker } from "@/components/number-ticker";

<NumberTicker
  value={price}
  format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
  className="text-4xl font-semibold"
/>`;
  },
};
