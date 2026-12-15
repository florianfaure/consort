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
  /** `md` for a quote on its own, `sm` for one in a card, a sidebar or a row of them. */
  size?: "sm" | "md";
}

/** Each size: its padding, its gaps, its words, its mark and its face. */
const SIZES = {
  md: {
    figure: "gap-4 p-5 rounded-consort-xl",
    text: "text-base",
    mark: 20,
    caption: "text-sm",
    avatar: "md",
  },
  sm: {
    figure: "gap-3 p-4 rounded-consort-lg",
    text: "text-sm",
    mark: 16,
    caption: "text-xs",
    avatar: "sm",
  },
} as const;

/**
 * A quote set apart from the text, on a soft ground: Neume's pixel quotation mark, what someone
 * said in a relaxed line, and who said it, with their face. `md` for a testimonial on its own,
 * `sm` for a quote in a card, a sidebar or among others.
 */
export function Quote({
  children,
  author,
  source,
  avatar,
  cite,
  size = "md",
  className,
  ...props
}: QuoteProps) {
  const sized = SIZES[size];
  return (
    <figure
      data-slot="quote"
      data-size={size}
      className={cn("flex flex-col bg-consort-bg-muted/60", sized.figure, className)}
      {...props}
    >
      <QuoteMark
        aria-hidden
        size={sized.mark}
        className="text-consort-fg-subtle rtl:-scale-x-100"
      />
      <blockquote
        cite={cite}
        className={cn("leading-relaxed text-pretty text-consort-fg", sized.text)}
      >
        <p>{children}</p>
      </blockquote>
      {author && (
        <figcaption className={cn("flex items-center gap-2.5", sized.caption)}>
          <Avatar src={avatar} name={author} size={sized.avatar} />
          <span className="flex min-w-0 flex-col">
            <span className="font-medium text-consort-fg">{author}</span>
            {source && <span className="text-consort-fg-muted">{source}</span>}
          </span>
        </figcaption>
      )}
    </figure>
  );
}
