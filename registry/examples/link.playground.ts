import type { Playground } from "@/registry/examples/types";

export const linkPlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import { Link } from "@/components/ui/link";

<p>
  Read the <Link href="/docs/installation">installation guide</Link>.
</p>`;
  },
};
