"use client";

import * as React from "react";
import { Check, Copy } from "@neume-icons/react";
import { cn } from "@/lib/utils";

export function CopyButton({ text, className }: { text: string; className?: string }) {
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
        } catch {
          // Clipboard refused (insecure context or denied permission): leave the button as is.
        }
      }}
      className={cn(
        "grid size-8 place-items-center rounded-consort-md text-consort-fg-subtle transition-[color,background-color,scale] duration-200 ease-consort-out hover:bg-consort-bg-muted hover:text-consort-fg active:scale-[0.94]",
        className,
      )}
    >
      <span className="sr-only">{copied ? "Copied" : "Copy code"}</span>
      {copied ? <Check size={16} /> : <Copy size={16} />}
      <span aria-live="polite" className="sr-only">
        {copied ? "Copied to clipboard" : ""}
      </span>
    </button>
  );
}
