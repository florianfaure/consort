"use client";

import { InlineEdit } from "@/registry/consort/components/inline-edit";

const TAKEN = ["ada", "admin", "consort"];

/** A save that a server can refuse: a handle that is already taken. */
function saveHandle(handle: string) {
  return new Promise<void>((resolve, reject) =>
    setTimeout(() => {
      if (TAKEN.includes(handle.toLowerCase())) reject(new Error(`@${handle} is taken`));
      else resolve();
    }, 700),
  );
}

export default function InlineEditSave() {
  return (
    <p className="text-sm text-consort-fg-muted">
      Your handle is{" "}
      <span className="font-medium text-consort-fg">
        @
        <InlineEdit
          label="Handle"
          defaultValue="mira"
          validate={(handle) =>
            /^[a-z0-9_]{2,20}$/i.test(handle) ? undefined : "2 to 20 letters, digits or _"
          }
          onValueChange={saveHandle}
        />
      </span>
      . Try “ada”.
    </p>
  );
}
