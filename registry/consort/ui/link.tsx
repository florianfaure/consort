import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@/lib/utils";

export type LinkProps = useRender.ComponentProps<"a">;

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
 */
export function Link({ render, className, children, ...props }: LinkProps) {
  const newTab = props.target === "_blank";
  return useRender({
    render,
    defaultTagName: "a",
    props: mergeProps<"a">(
      {
        ...{ "data-slot": "link" },
        className: cn(
          "cursor-pointer text-consort-fg box-decoration-clone",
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
        children: newTab ? (
          <>
            {children}
            <span className="sr-only"> (opens in a new tab)</span>
          </>
        ) : (
          children
        ),
      },
      props,
    ),
  });
}
