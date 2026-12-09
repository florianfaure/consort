"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "@neume-icons/react";
import { Tooltip } from "@/registry/consort/components/tooltip";
import { Button } from "@/registry/consort/ui/button";

export default function TooltipCopy() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <Tooltip label={copied ? "Copied!" : "Copy email"} forceVisible={copied}>
      <Button
        icon={copied ? <Check /> : <Copy />}
        label="Copy email"
        tooltip={false}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText("hello@example.com");
          } finally {
            setCopied(true);
          }
        }}
      />
    </Tooltip>
  );
}
