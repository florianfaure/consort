"use client";

import { Link } from "@neume-icons/react";
import { CopyButton } from "@/registry/consort/components/copy-button";
import type { PlaygroundState } from "@/registry/examples/types";

const COMMAND = "npx shadcn@latest add @consort/copy-button";

/** A command to copy: a lone icon beside it, or a button that says what it copies. */
export function CopyButtonDemo({ state }: { state: PlaygroundState }) {
  if (state.style === "words") {
    return (
      <div className="flex w-full max-w-sm items-center justify-between gap-3 rounded-consort-lg border border-consort-border py-1.5 ps-3 pe-1.5">
        <span className="flex min-w-0 items-center gap-2 text-sm text-consort-fg-muted">
          <Link size={16} className="shrink-0 text-consort-fg-subtle" />
          <span className="truncate">consort.dev/invite/7f3k-q2m9</span>
        </span>
        <CopyButton value="https://consort.dev/invite/7f3k-q2m9" variant="secondary" size="sm">
          Copy link
        </CopyButton>
      </div>
    );
  }
  return (
    <div className="flex w-full max-w-md items-center justify-between gap-3 rounded-consort-lg bg-consort-bg-subtle py-1.5 ps-4 pe-1.5 shadow-[inset_0_0_0_1px_var(--consort-border)]">
      <code className="truncate font-mono text-[13px] text-consort-fg">{COMMAND}</code>
      <CopyButton value={COMMAND} label="Copy the command" size="sm" />
    </div>
  );
}
