import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@/lib/utils";

type Tone = "neutral" | "positive" | "warning" | "negative";

/**
 * Each tone: a faint tint of its colour, with its ink. The inks are a step darker in light mode
 * and lighter in dark mode than the colour itself, so the words meet WCAG AA on the tint.
 */
const TONES: Record<Tone, string> = {
  neutral: "bg-consort-bg-muted text-consort-fg-muted",
  positive: "bg-consort-positive/10 text-consort-fg-positive",
  warning: "bg-consort-warning/10 text-consort-fg-warning",
  negative: "bg-consort-negative/10 text-consort-fg-negative",
};

/** The icon's size, in px: Neume draws each size on its own grid, so it is asked for, not scaled. */
const ICON_SIZE = 12;

export interface BadgeProps extends useRender.ComponentProps<"span"> {
  /**
   * `neutral` for a plain fact (Beta, Draft), `positive` for what went well (Paid, Online),
   * `warning` for what needs an eye (Expiring), `negative` for what failed (Overdue, Offline).
   */
  tone?: Tone;
  /**
   * A small icon before the words, in the tone's ink: a filled Neume icon, such as
   * `<CheckCircleSolid />`. It is drawn at 12 px.
   */
  icon?: React.ReactElement;
}

/**
 * A short status, as a small tag: Beta, Paid, Overdue. Its tone says what kind of news it is,
 * and a small filled icon before the words can show it. Its corners round like a
 * Button's, in proportion to its height. It only reads: to remove a tag, use a Chip.
 */
export function Badge({ render, tone = "neutral", icon, className, ...props }: BadgeProps) {
  return useRender({
    render,
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        ...{ "data-slot": "badge", "data-tone": tone },
        className: cn(
          "inline-flex h-5 max-w-full shrink-0 items-center gap-1 rounded-consort-sm px-2",
          "text-xs leading-none font-medium whitespace-nowrap select-none",
          // An icon sits a little closer to the edge than the words: it looks lighter.
          "has-[[data-slot=badge-icon]]:pl-1.5",
          "[&_svg]:shrink-0",
          TONES[tone],
          className,
        ),
      },
      props,
      {
        children: (
          <>
            {icon && (
              <span aria-hidden data-slot="badge-icon" className="grid shrink-0 place-items-center">
                {React.cloneElement(icon as React.ReactElement<{ size?: number }>, {
                  size: ICON_SIZE,
                })}
              </span>
            )}
            {props.children}
          </>
        ),
      },
    ),
  });
}
