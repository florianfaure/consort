import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@/lib/utils";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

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

/**
 * Each tone, rendered as a button: its tint deepens under the pointer and while its menu is open,
 * rather than a grey ground laid over it.
 */
const PRESSABLE_TONES: Record<Tone, string> = {
  neutral: "hover:bg-consort-border data-popup-open:bg-consort-border",
  positive: "hover:bg-consort-positive/20 data-popup-open:bg-consort-positive/20",
  warning: "hover:bg-consort-warning/20 data-popup-open:bg-consort-warning/20",
  negative: "hover:bg-consort-negative/20 data-popup-open:bg-consort-negative/20",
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
 * Button's, in proportion to its height. To remove a tag, use a Chip.
 *
 * Rendered as a button (`render={<button />}`), it opens what changes it, such as a menu of
 * labels: its own tint deepens under the pointer, pixels light up in its ink, and a press sinks it.
 */
export function Badge({ render, tone = "neutral", icon, className, ...props }: BadgeProps) {
  const pressable = React.isValidElement(render) && render.type === "button";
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
          pressable && [
            "relative isolate cursor-consort-pointer overflow-hidden",
            "transition-[background-color,scale] duration-150 ease-consort-out active:scale-95 motion-reduce:active:scale-100",
            "outline-2 outline-offset-1 outline-transparent focus-visible:outline-consort-ring",
            PRESSABLE_TONES[tone],
          ],
          className,
        ),
      },
      props,
      {
        children: (
          <>
            {pressable && <PixelGlow strength={0.11} />}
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
