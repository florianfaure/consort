"use client";

import { Textarea } from "@/registry/consort/components/textarea";

const EMBED = `<iframe
  src="https://example.com/embed/7f3k9q"
  width="640"
  height="360"
  loading="lazy"
></iframe>`;

export default function TextareaCopy() {
  return (
    <div className="flex w-96 max-w-full flex-col gap-2">
      <label htmlFor="textarea-copy" className="text-sm font-medium text-consort-fg">
        Embed code
      </label>
      <Textarea
        id="textarea-copy"
        defaultValue={EMBED}
        readOnly
        copyable
        spellCheck={false}
        className="font-mono"
      />
    </div>
  );
}
