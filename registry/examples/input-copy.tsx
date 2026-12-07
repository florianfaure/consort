"use client";

import { Input } from "@/registry/consort/components/input";

export default function InputCopy() {
  return (
    <div className="flex w-80 flex-col gap-2">
      <label htmlFor="input-copy" className="text-sm font-medium text-consort-fg">
        Invite link
      </label>
      <Input id="input-copy" defaultValue="https://example.com/invite/7f3k9q" readOnly copyable />
    </div>
  );
}
