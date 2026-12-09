import { Link } from "@/registry/consort/ui/link";

export function LinkDemo() {
  return (
    <p className="max-w-xs text-sm leading-6 text-consort-fg-muted">
      Read the <Link href="#installation">installation guide</Link>, then pick a component. Every
      one of them ships as source you can <Link href="#theming">change to fit your product</Link>.
    </p>
  );
}
