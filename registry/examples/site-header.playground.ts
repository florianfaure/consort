import type { Playground } from "@/registry/examples/types";

export const siteHeaderPlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import { SiteHeader } from "@/components/site-header";

<SiteHeader>
  <Logo />
  <NavigationMenu>…</NavigationMenu>
  <Button variant="primary" size="sm">Get started</Button>
</SiteHeader>`;
  },
};
