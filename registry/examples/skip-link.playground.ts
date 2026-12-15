import type { Playground } from "@/registry/examples/types";

export const skipLinkPlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import { SkipLink } from "@/components/skip-link";

<body>
  <SkipLink />
  <Header />
  <main id="main" tabIndex={-1}>…</main>
</body>`;
  },
};
