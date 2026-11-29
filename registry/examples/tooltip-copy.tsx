"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "@neume-icons/react";
import { Tooltip } from "@/registry/consort/components/tooltip";

export default function TooltipCopy() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <Tooltip label={copied ? "Copied!" : "Copy email"} forceVisible={copied}>
      <button
        type="button"
        aria-label="Copy email"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText("hello@example.com");
          } finally {
            setCopied(true);
          }
        }}
        className="grid size-10 place-items-center rounded-full bg-consort-bg-muted text-consort-fg transition-colors hover:bg-consort-border focus-visible:outline-2 focus-visible:outline-consort-ring"
      >
        {copied ? <Check size={16} /> : <Copy size={16} />}
      </button>
    </Tooltip>
  );
}
