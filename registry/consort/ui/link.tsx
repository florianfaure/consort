"use client";

import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@/lib/utils";

export interface LinkProps extends useRender.ComponentProps<"a"> {
  /**
   * A small picture of where the link leads, such as a brand's logo: it follows the pointer
   * while it is over the link, below and to the right of the hand. A mouse or a pen only.
   */
  logo?: React.ReactNode;
}

/**
 * A link in running text: the words in the text's colour, over a 2 px line in a soft grey that
 * turns the colour of the text under the pointer or the keyboard focus. It wraps with the text,
 * each line underlined.
 *
 * An `<a>` by default: pass your router's link with `render`, such as `render={<NextLink href="/" />}`.
 *
 * With `target="_blank"` it opens a new tab, so it says so to assistive tech, after its words, and
 * keeps the new page from reaching back into this one (`rel="noopener noreferrer"` unless you set
 * your own `rel`).
 *
 * With a `logo`, the picture goes with the pointer over the link: 8 px to the right of it and
 * 16 px under, so the hand stays whole. It is decoration, hidden from assistive tech, and a
 * finger or the keyboard gets none of it. It is not the house reveal, on purpose: it belongs to
 * the pointer, so it is there at once and fades out where the pointer left it.
 */
export function Link({ render, className, children, logo, ...props }: LinkProps) {
  const newTab = props.target === "_blank";
  const [following, setFollowing] = React.useState(false);

  // The position is written straight to the node: a render per pointer move would be waste.
  // The picture sits in the top layer, so no overflow or transformed parent clips or shifts it.
  const follow = (event: React.PointerEvent<HTMLElement>) => {
    const node = event.currentTarget.querySelector<HTMLElement>(":scope > [data-slot=link-logo]");
    // A touch has no hover: the picture would show up under the finger as it taps.
    if (!node || event.pointerType === "touch") return;
    node.style.translate = `${event.clientX + 8}px ${event.clientY + 16}px`;
    if (!node.matches(":popover-open")) node.showPopover();
    setFollowing(true);
  };
  return useRender({
    render,
    defaultTagName: "a",
    props: mergeProps<"a">(
      {
        ...{ "data-slot": "link" },
        className: cn(
          "cursor-consort-pointer text-consort-fg box-decoration-clone",
          // The line: a gradient of one colour along the bottom of each line of text, in a grey
          // between the stroke and the strong stroke.
          "bg-linear-to-r bg-no-repeat bg-[position:0_100%] bg-[size:100%_2px]",
          "[--link-line:color-mix(in_oklch,var(--consort-border),var(--consort-border-strong)_20%)] from-(--link-line) to-(--link-line)",
          "hover:from-consort-fg hover:to-consort-fg focus-visible:from-consort-fg focus-visible:to-consort-fg",
          "data-popup-open:from-consort-fg data-popup-open:to-consort-fg",
          "active:from-(--link-line) active:to-(--link-line)",
          "transition-colors duration-(--consort-duration-fast) ease-consort-out motion-reduce:transition-none",
          "outline-2 outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
          className,
        ),
        rel: newTab ? "noopener noreferrer" : undefined,
        ...(logo != null && {
          onPointerMove: follow,
          onPointerLeave: () => setFollowing(false),
        }),
        children: (
          <>
            {children}
            {newTab && <span className="sr-only"> (opens in a new tab)</span>}
            {/* Two nodes: the outer one carries the position, with no transition, the inner
             * one the fade. It stays mounted, as a leaving node could not fade. */}
            {logo != null && (
              <span
                popover="manual"
                aria-hidden="true"
                data-slot="link-logo"
                className="pointer-events-none fixed inset-auto top-0 left-0 m-0 overflow-visible border-0 bg-transparent p-0"
              >
                <span
                  data-state={following ? "open" : "closed"}
                  className={cn(
                    "hidden data-[state=open]:flex",
                    "opacity-0 transition-[opacity,display] transition-discrete duration-(--consort-duration-fast) ease-consort-out",
                    "data-[state=open]:opacity-100 data-[state=open]:duration-0",
                    "motion-reduce:transition-none",
                  )}
                >
                  {logo}
                </span>
              </span>
            )}
          </>
        ),
      },
      props,
    ),
  });
}
