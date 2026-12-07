"use client";

import { Textarea } from "@/registry/consort/components/textarea";

export default function TextareaInvalid() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-2">
      <label htmlFor="textarea-invalid" className="text-sm font-medium text-consort-fg">
        Steps to reproduce
      </label>
      <Textarea
        id="textarea-invalid"
        defaultValue="It crashes."
        aria-invalid
        aria-describedby="textarea-invalid-message"
      />
      <p id="textarea-invalid-message" className="text-xs text-consort-fg-negative">
        Describe what you did, step by step, so we can do it again.
      </p>
    </div>
  );
}
