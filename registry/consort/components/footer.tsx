import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@/lib/utils";

/**
 * The foot of a site: who it is, a few columns of links, and a last line for the fine print and
 * the socials. With room, the brand and the columns share one row; in a narrow footer, the brand
 * takes a row of its own and the columns go two by two. It reads its own width, not the window's.
 */
export function Footer({ className, children, style, ...props }: React.ComponentProps<"footer">) {
  const columns = React.Children.toArray(children).filter(
    (child) => React.isValidElement(child) && child.type === FooterGroup,
  ).length;
  return (
    <footer
      data-slot="footer"
      className={cn("@container border-t border-consort-border px-4 pt-10 pb-6 sm:px-6", className)}
      style={{ "--footer-columns": Math.max(columns, 1), ...style } as React.CSSProperties}
      {...props}
    >
      <div className="grid grid-cols-2 gap-x-8 gap-y-10 @2xl:grid-cols-[minmax(0,2fr)_repeat(var(--footer-columns),minmax(0,1fr))]">
        {children}
      </div>
    </footer>
  );
}

/** Who it is: a logo and a line, first. */
export function FooterBrand({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="footer-brand"
      className={cn(
        "col-span-2 flex max-w-xs flex-col items-start gap-3 text-sm text-consort-fg-muted @2xl:col-span-1",
        className,
      )}
      {...props}
    />
  );
}

export interface FooterGroupProps extends React.ComponentProps<"div"> {
  /** What its links have in common: "Product", "Company". */
  title: string;
}

/** A column of links under a title, set in the pixel accent. */
export function FooterGroup({ title, className, children, ...props }: FooterGroupProps) {
  const id = React.useId();
  return (
    <div
      data-slot="footer-group"
      className={cn("flex min-w-0 flex-col gap-3", className)}
      {...props}
    >
      <p id={id} className="font-consort-accent text-xs text-consort-fg-muted">
        {title}
      </p>
      <ul aria-labelledby={id} className="flex flex-col gap-2 text-sm">
        {React.Children.map(children, (child) => child && <li>{child}</li>)}
      </ul>
    </div>
  );
}

/**
 * A link in a column: muted, it darkens under the pointer. A link in a list, not a pressable
 * surface, so it has no pixel glow, as the docs' navigation.
 *
 * An `<a>` by default: pass your router's link with `render`, such as `render={<NextLink href="/" />}`.
 */
export function FooterLink({ render, className, ...props }: useRender.ComponentProps<"a">) {
  return useRender({
    render,
    defaultTagName: "a",
    props: mergeProps<"a">(
      {
        ...{ "data-slot": "footer-link" },
        className: cn(
          "inline-flex items-center gap-1 rounded-consort-xs text-consort-fg-muted transition-colors duration-150 ease-consort-out hover:text-consort-fg",
          "outline-2 outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
          "[&_svg]:size-4 [&_svg]:shrink-0",
          className,
        ),
      },
      props,
    ),
  });
}

/** The last line, across every column: the fine print at the start, the socials at the end. */
export function FooterBottom({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="footer-bottom"
      className={cn(
        "col-span-full flex flex-wrap items-center justify-between gap-4 border-t border-consort-border pt-6 text-xs text-consort-fg-muted",
        className,
      )}
      {...props}
    />
  );
}
