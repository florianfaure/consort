import { Inbox } from "@neume-icons/react";
import {
  EmptyState,
  EmptyStateDescription,
  EmptyStateTitle,
} from "@/registry/consort/components/empty-state";

/** An inbox with nothing left in it: no action to take, only the news that it is done. */
export default function EmptyStateInbox() {
  return (
    <section
      aria-label="Inbox"
      className="w-80 rounded-consort-xl border border-consort-border bg-consort-bg"
    >
      <header className="border-b border-consort-border px-4 py-3 text-sm font-medium text-consort-fg">
        Inbox
      </header>
      <EmptyState icon={<Inbox />}>
        <EmptyStateTitle>You&apos;re all caught up</EmptyStateTitle>
        <EmptyStateDescription>New messages will land here.</EmptyStateDescription>
      </EmptyState>
    </section>
  );
}
