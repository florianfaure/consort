import type { Playground } from "@/registry/examples/types";

export const quotePlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import { Quote } from "@/components/quote";

<Quote author="Ada Park" source="Design engineer" avatar="/ada.png">
  We swapped our popovers for Consort's in an afternoon.
</Quote>`;
  },
};
