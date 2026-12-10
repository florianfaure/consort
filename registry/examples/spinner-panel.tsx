import { Spinner } from "@/registry/consort/ui/spinner";

/** A panel that waits for its content: a larger spinner, and a line that says what is coming. */
export default function SpinnerPanel() {
  return (
    <section
      aria-label="Activity"
      className="flex h-48 w-80 flex-col rounded-consort-xl border border-consort-border bg-consort-bg"
    >
      <header className="border-b border-consort-border px-4 py-3 text-sm font-medium text-consort-fg">
        Activity
      </header>
      <div
        role="status"
        className="flex flex-1 flex-col items-center justify-center gap-3 text-sm text-consort-fg-muted"
      >
        <Spinner size={24} aria-hidden />
        Loading the last 30 days…
      </div>
    </section>
  );
}
