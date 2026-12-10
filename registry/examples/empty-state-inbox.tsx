import { Inbox } from "@neume-icons/react";
import {
  EmptyState,
  EmptyStateDescription,
  EmptyStateTitle,
} from "@/registry/consort/components/empty-state";
import { Card, CardHeader, CardTitle } from "@/registry/consort/ui/card";
import { Separator } from "@/registry/consort/ui/separator";

/** An inbox with nothing left in it: no action to take, only the news that it is done. */
export default function EmptyStateInbox() {
  return (
    <Card render={<section />} aria-labelledby="inbox-title" className="w-80 max-w-full pb-0">
      <CardHeader>
        <CardTitle id="inbox-title">Inbox</CardTitle>
      </CardHeader>
      <Separator />
      <EmptyState icon={<Inbox />} className="pt-6 pb-8">
        <EmptyStateTitle>You&apos;re all caught up</EmptyStateTitle>
        <EmptyStateDescription>New messages will land here.</EmptyStateDescription>
      </EmptyState>
    </Card>
  );
}
