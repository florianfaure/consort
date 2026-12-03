import { Kbd } from "@/registry/consort/ui/kbd";

export function KbdDemo() {
  return (
    <p className="flex items-center gap-1 text-sm text-consort-fg-muted">
      Press <Kbd>⌘</Kbd> <Kbd>K</Kbd> to search
    </p>
  );
}
