import { cn } from "@/lib/utils";
import { CopyButton } from "@/registry/consort/components/copy-button";

/** Pre-highlighted code (see highlight.ts) in a frame with a copy button. Server or client. */
export function CodeFrame({
  html,
  code,
  className,
}: {
  html: string;
  code: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-consort-lg bg-consort-bg-subtle shadow-[inset_0_0_0_1px_var(--consort-border)]",
        className,
      )}
    >
      <div
        className="overflow-auto py-4 pr-12 pl-5 font-mono text-[13px] leading-[1.7]"
        dangerouslySetInnerHTML={{ __html: html }}
      />
      {/* Consort's own Copy Button: placed by a wrapper, as its tooltip wraps the button. */}
      <div className="absolute top-2 right-2">
        <CopyButton
          value={code}
          label="Copy code"
          size="sm"
          className="bg-consort-bg-subtle text-consort-fg-subtle hover:text-consort-fg"
        />
      </div>
    </div>
  );
}
