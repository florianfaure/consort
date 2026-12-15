import { Bluesky, Github, X } from "@neume-icons/react";
import {
  Footer,
  FooterBottom,
  FooterBrand,
  FooterGroup,
  FooterLink,
} from "@/registry/consort/components/footer";

export function FooterDemo() {
  return (
    <Footer className="w-full max-w-2xl rounded-consort-lg border bg-consort-bg">
      <FooterBrand>
        <span className="font-consort-accent text-base text-consort-fg">Consort</span>
        <p>Components with motion, polish and taste.</p>
      </FooterBrand>
      <FooterGroup title="Product">
        <FooterLink href="#footer-demo">Components</FooterLink>
        <FooterLink href="#footer-demo">Blocks</FooterLink>
        <FooterLink href="#footer-demo">Theming</FooterLink>
      </FooterGroup>
      <FooterGroup title="Resources">
        <FooterLink href="#footer-demo">Docs</FooterLink>
        <FooterLink href="#footer-demo">Changelog</FooterLink>
        <FooterLink href="#footer-demo">llms.txt</FooterLink>
      </FooterGroup>
      <FooterGroup title="Community">
        <FooterLink href="#footer-demo">GitHub</FooterLink>
        <FooterLink href="#footer-demo">Discussions</FooterLink>
      </FooterGroup>
      <FooterBottom>
        <p>© 2026 Consort. MIT licensed.</p>
        <div className="flex gap-3">
          <FooterLink href="#footer-demo" aria-label="GitHub">
            <Github />
          </FooterLink>
          <FooterLink href="#footer-demo" aria-label="X">
            <X />
          </FooterLink>
          <FooterLink href="#footer-demo" aria-label="Bluesky">
            <Bluesky />
          </FooterLink>
        </div>
      </FooterBottom>
    </Footer>
  );
}
