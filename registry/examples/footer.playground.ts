import type { Playground } from "@/registry/examples/types";

export const footerPlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import { Footer, FooterBottom, FooterBrand, FooterGroup, FooterLink } from "@/components/footer";

<Footer>
  <FooterBrand>…</FooterBrand>
  <FooterGroup title="Product">
    <FooterLink href="/docs">Docs</FooterLink>
  </FooterGroup>
  <FooterBottom>© 2026</FooterBottom>
</Footer>`;
  },
};
