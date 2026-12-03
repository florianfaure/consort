"use client";

import { Button } from "@/registry/consort/ui/button";
import { toast } from "@/registry/consort/components/toast";

const save = () => new Promise((resolve) => setTimeout(resolve, 1600));

export default function ToastUpdate() {
  return (
    <Button
      onClick={async () => {
        const id = toast.loading("Saving changes…");
        await save();
        toast.success("Changes saved", {
          id,
          description: "Everyone on the project sees the new version.",
        });
      }}
    >
      Save
    </Button>
  );
}
