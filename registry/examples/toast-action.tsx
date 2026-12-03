"use client";

import { Archive } from "@neume-icons/react";
import { Button } from "@/registry/consort/ui/button";
import { toast } from "@/registry/consort/components/toast";

export default function ToastAction() {
  return (
    <Button
      onClick={() =>
        toast("Conversation archived", {
          icon: <Archive />,
          action: { label: "Undo", onClick: () => toast("Conversation restored") },
        })
      }
    >
      Archive
    </Button>
  );
}
