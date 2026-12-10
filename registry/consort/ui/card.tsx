import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@/lib/utils";

type Variant = "outline" | "elevated" | "filled";

/**
 * Each variant, its surface. The edge is a 1 px ring drawn outside the card rather than a border:
 * nothing inside loses a pixel to it.
 */
const VARIANTS: Record<Variant, string> = {
  outline: "bg-consort-bg shadow-[0_0_0_1px_var(--consort-border)]",
  // A step lighter in dark mode, where a shadow alone barely shows.
  elevated:
    "bg-consort-bg shadow-[0_0_0_1px_var(--consort-border),var(--consort-shadow-md)] dark:bg-consort-bg-subtle",
  filled: "bg-consort-bg-muted",
};

/** One part of the card, as a `div` unless rendered as something else. */
function part(slot: string, base: string) {
  return function CardPart({ render, className, ...props }: useRender.ComponentProps<"div">) {
    return useRender({
      render,
      defaultTagName: "div",
      props: mergeProps<"div">(
        { "data-slot": slot, className: cn(base, className) } as object,
        props,
      ),
    });
  };
}

export interface CardProps extends useRender.ComponentProps<"div"> {
  /**
   * `outline` for a region on the page, `elevated` for a card that stands above it (the plan you
   * recommend, a card on a busy background), `filled` for a quiet group inside another surface,
   * such as a dialog or a sidebar.
   */
  variant?: Variant;
}

/**
 * A surface on the page that groups one region: a setting, a summary, a short form. Its parts
 * stack with even space between them and share its side padding, so they line up. Its padding
 * and corners are the Alert's, the Toast's and the Popover's: 16 px of each. It is a `div`;
 * render it as a `section` or an `article` when it stands on its own.
 */
export function Card({ render, variant = "outline", className, ...props }: CardProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "data-slot": "card",
        "data-variant": variant,
        className: cn(
          "flex min-w-0 flex-col gap-4 rounded-consort-lg py-4 text-consort-fg",
          VARIANTS[variant],
          className,
        ),
      } as object,
      props,
    ),
  });
}

/**
 * An image or a video in a rounded frame inside the card, lined up with the text. An `img` or a
 * `video` inside fills it and is cropped to cover: give it its shape with `className`, such as
 * `aspect-video`. A faint inner edge keeps a pale image from melting into the card.
 */
export const CardMedia = part(
  "card-media",
  cn(
    "relative mx-4 overflow-hidden rounded-consort-md bg-consort-bg-muted *:block *:size-full *:object-cover",
    "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit]",
    "after:shadow-[inset_0_0_0_1px_oklch(0_0_0/0.08)] dark:after:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.1)]",
  ),
);

/**
 * The card's top: its title and description, and a `CardAction` across from them if it has
 * one.
 */
export const CardHeader = part(
  "card-header",
  "grid auto-rows-min grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 px-4",
);

/** What the card is about, in a few words, in the pixel accent. */
export const CardTitle = part(
  "card-title",
  "col-start-1 font-consort-accent text-base leading-6 font-medium text-consort-fg",
);

/** A sentence under the title. */
export const CardDescription = part(
  "card-description",
  "col-start-1 mt-0.5 text-sm text-pretty text-consort-fg-muted",
);

/**
 * At the header's end, across from the title: a button, a menu, a badge. It is one title line
 * tall and centres what it holds on that line, whatever its height.
 */
export const CardAction = part(
  "card-action",
  "col-start-2 row-span-2 row-start-1 flex h-6 items-center self-start justify-self-end",
);

/** The card's body. */
export const CardContent = part("card-content", "px-4 text-sm");

/** The card's actions, at its end, in a row. */
export const CardFooter = part("card-footer", "flex flex-wrap items-center gap-2 px-4");
