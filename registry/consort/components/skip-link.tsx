import { cn } from "@/lib/utils";
import { buttonVariants } from "@/registry/consort/ui/button";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

export interface SkipLinkProps extends React.ComponentProps<"a"> {
  /** Where it leads: the `id` of the page's main content, as a fragment. */
  href?: string;
}

/**
 * The first stop of the `Tab` key: a link past the header and its navigation, straight to the
 * page's content. Hidden until it has the keyboard focus, it then rises in at the top corner of
 * the page as a primary Button, and leaves as soon as the focus does.
 *
 * Put it first in the `<body>`, and give the main content the `id` it leads to.
 */
export function SkipLink({
  href = "#main",
  children = "Skip to content",
  className,
  ...props
}: SkipLinkProps) {
  return (
    <a
      data-slot="skip-link"
      href={href}
      className={buttonVariants({
        variant: "primary",
        className: cn(
          // Out of sight, not out of reach: still the first stop of the `Tab` key.
          "fixed start-3 top-3 z-(--consort-z-overlay,50) not-focus:sr-only",
          "transition-[opacity,translate,filter] duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
          "starting:-translate-y-2 starting:opacity-0 starting:blur-[4px] motion-reduce:starting:translate-y-0",
          className,
        ),
      })}
      {...props}
    >
      <PixelGlow strength={0.2} />
      {children}
    </a>
  );
}
