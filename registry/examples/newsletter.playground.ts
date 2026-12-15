import type { Playground } from "@/registry/examples/types";

export const newsletterPlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import { Newsletter } from "@/components/newsletter";

<Newsletter
  onSubscribe={async (email) => {
    await fetch("/api/subscribe", { method: "POST", body: JSON.stringify({ email }) });
  }}
/>`;
  },
};
