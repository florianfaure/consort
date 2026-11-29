import { CopyButton } from "@/app/_site/copy-button";
import { cn } from "@/lib/utils";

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
      <CopyButton text={code} className="absolute top-2 right-2 bg-consort-bg-subtle" />
    </div>
  );
}
