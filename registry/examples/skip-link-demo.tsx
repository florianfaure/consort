import { SkipLink } from "@/registry/consort/components/skip-link";
import { Kbd } from "@/registry/consort/ui/kbd";

export function SkipLinkDemo() {
  return (
    <div className="relative w-full max-w-md overflow-hidden rounded-consort-lg border border-consort-border bg-consort-bg">
      {/* In a page it sits fixed at the top corner; here, at the top corner of the frame. */}
      <SkipLink href="#skip-link-demo-main" className="absolute" />
      <nav
        aria-label="Demo"
        className="flex gap-4 border-b border-consort-border px-4 py-3 text-sm"
      >
        <a href="#skip-link-demo-main" className="text-consort-fg">
          Home
        </a>
        <a href="#skip-link-demo-main" className="text-consort-fg-muted">
          Docs
        </a>
        <a href="#skip-link-demo-main" className="text-consort-fg-muted">
          Blog
        </a>
      </nav>
      <main
        id="skip-link-demo-main"
        tabIndex={-1}
        className="px-4 py-6 text-sm text-consort-fg-muted outline-none"
      >
        Click here, then press <Kbd>Shift</Kbd> <Kbd>Tab</Kbd> until the link shows.
      </main>
    </div>
  );
}
