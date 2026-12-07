"use client";

import { Input } from "@/registry/consort/components/input";

export default function InputInvalid() {
  return (
    <div className="flex w-72 flex-col gap-2">
      <label htmlFor="input-invalid" className="text-sm font-medium text-consort-fg">
        Username
      </label>
      <Input
        id="input-invalid"
        defaultValue="ada lovelace"
        aria-invalid
        aria-describedby="input-invalid-error"
      />
      <p id="input-invalid-error" className="text-sm text-consort-fg-negative">
        Use letters, numbers and dashes, without spaces.
      </p>
    </div>
  );
}
