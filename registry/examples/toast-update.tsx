"use client";

import { toast } from "@/registry/consort/components/toast";

const save = () => new Promise((resolve) => setTimeout(resolve, 1600));

export default function ToastUpdate() {
  return (
    <button
      type="button"
      onClick={async () => {
        const id = toast.loading("Saving changes…");
        await save();
        toast.success("Changes saved", {
          id,
          description: "Everyone on the project sees the new version.",
        });
      }}
      className="h-10 cursor-pointer rounded-full bg-consort-bg-muted px-4 text-sm font-medium text-consort-fg transition-colors hover:bg-consort-border focus-visible:outline-2 focus-visible:outline-consort-ring"
    >
      Save
    </button>
  );
}
