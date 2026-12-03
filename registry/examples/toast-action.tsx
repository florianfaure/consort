"use client";

import { Archive } from "@neume-icons/react";
import { toast } from "@/registry/consort/components/toast";

export default function ToastAction() {
  return (
    <button
      type="button"
      onClick={() =>
        toast("Conversation archived", {
          icon: <Archive />,
          action: { label: "Undo", onClick: () => toast("Conversation restored") },
        })
      }
      className="h-10 cursor-pointer rounded-full bg-consort-bg-muted px-4 text-sm font-medium text-consort-fg transition-colors hover:bg-consort-border focus-visible:outline-2 focus-visible:outline-consort-ring"
    >
      Archive
    </button>
  );
}
