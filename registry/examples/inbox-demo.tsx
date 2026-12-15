import { Inbox } from "@/registry/consort/blocks/inbox";
import { Toaster } from "@/registry/consort/components/toast";

export function InboxDemo() {
  return (
    <>
      <Inbox />
      {/* Mount it once, near the root of your app. */}
      <Toaster />
    </>
  );
}
