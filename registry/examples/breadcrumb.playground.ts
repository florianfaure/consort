import type { Playground } from "@/registry/examples/types";

export const breadcrumbPlayground: Playground = {
  knobs: [
    {
      key: "space",
      label: "Space",
      options: [
        { value: "wide", label: "Wide" },
        { value: "narrow", label: "Narrow" },
      ],
    },
  ],
  defaults: { space: "wide" },
  code() {
    return `import { Breadcrumb, BreadcrumbLink, BreadcrumbPage } from "@/components/breadcrumb";

<Breadcrumb>
  <BreadcrumbLink href="/">Home</BreadcrumbLink>
  <BreadcrumbLink href="/docs">Docs</BreadcrumbLink>
  <BreadcrumbLink href="/docs/components">Components</BreadcrumbLink>
  <BreadcrumbLink href="/docs/components/forms">Forms</BreadcrumbLink>
  <BreadcrumbPage>Number Field</BreadcrumbPage>
</Breadcrumb>`;
  },
};
