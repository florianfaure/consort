import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { ArrowRight } from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { Badge } from "@/registry/consort/ui/badge";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

export interface AnnouncementProps extends useRender.ComponentProps<"a"> {
  /** The word on the badge before the sentence: "New", "Beta", "v2". */
  badge?: React.ReactNode;
  /** The sentence: what's new, in a few words. */
  children: React.ReactNode;
}

/**
 * The pill above a hero that says what's new and leads to it: a badge, a sentence, an arrow. The
 * whole pill is the link. Under the pointer it greys, pixels light up, and the arrow steps
 * forward; a press sinks it.
 *
 * An `<a>` by default: pass your router's link with `render`, such as `render={<NextLink href="/" />}`.
 */
export function Announcement({ badge, children, render, className, ...props }: AnnouncementProps) {
  return useRender({
    render,
    defaultTagName: "a",
    props: mergeProps<"a">(
      {
        ...{ "data-slot": "announcement" },
        className: cn(
          "group/announcement relative isolate inline-flex h-8 max-w-full cursor-consort-pointer items-center gap-2 rounded-full",
          "border border-consort-border bg-consort-bg ps-1 pe-3 text-sm text-consort-fg shadow-xs",
          "transition-[background-color,scale] duration-150 ease-consort-out",
          "hover:bg-consort-bg-muted active:scale-[0.98] motion-reduce:active:scale-100",
          "outline-2 outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
          !badge && "ps-3",
          className,
        ),
      },
      props,
      {
        children: (
          <>
            <PixelGlow strength={0.11} />
            {badge && (
              // The badge is round, as the pill it sits in.
              <Badge className="rounded-full bg-consort-bg-inverse text-consort-fg-inverse">
                {badge}
              </Badge>
            )}
            <span className="truncate">{children}</span>
            <ArrowRight
              aria-hidden
              size={16}
              className={cn(
                "-me-0.5 shrink-0 text-consort-fg-muted transition-[translate,color] duration-200 ease-consort-out",
                "group-hover/announcement:translate-x-0.5 group-hover/announcement:text-consort-fg",
                "group-focus-visible/announcement:translate-x-0.5 motion-reduce:translate-x-0!",
                "rtl:-scale-x-100",
              )}
            />
          </>
        ),
      },
    ),
  });
}
