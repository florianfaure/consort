import * as React from "react";
import { Quote as QuoteMark } from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { Avatar } from "@/registry/consort/ui/avatar";

export interface QuoteProps extends Omit<React.ComponentProps<"figure">, "children"> {
  /** What was said, without quotation marks: the Quote draws its own. */
  children: React.ReactNode;
  /** Who said it. */
  author?: string;
  /** Who they are, or where it was said: "Designer at Linear", "The Verge, 2026". */
  source?: string;
  /** Their photo. Without one, the Avatar shows their initials. */
  avatar?: string;
  /** The address of the source, if it has one. */
  cite?: string;
}

/**
 * A quote set apart from the text: what someone said, large, opened by Neume's pixel quotation
 * mark hanging in the margin, so the words line up with the text around them. Below, who said it,
 * with their face.
 */
export function Quote({ children, author, source, avatar, cite, className, ...props }: QuoteProps) {
  return (
    <figure data-slot="quote" className={cn("flex flex-col gap-4", className)} {...props}>
      <blockquote
        cite={cite}
        className="text-xl leading-snug font-medium text-balance text-consort-fg sm:text-2xl"
      >
        <p className="relative">
          {/* The mark hangs outside the words, so the text lines up with the text around it. */}
          <QuoteMark
            aria-hidden
            size={24}
            className="absolute -start-1 top-0.5 -translate-x-full text-consort-fg-subtle sm:top-1 rtl:translate-x-full rtl:-scale-x-100"
          />
          {children}
        </p>
      </blockquote>
      {author && (
        <figcaption className="flex items-center gap-3 text-sm">
          <Avatar src={avatar} name={author} size="md" />
          <span className="flex min-w-0 flex-col">
            <span className="font-medium text-consort-fg">{author}</span>
            {source && <span className="text-consort-fg-muted">{source}</span>}
          </span>
        </figcaption>
      )}
    </figure>
  );
}
