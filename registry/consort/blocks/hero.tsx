import * as React from "react";
import { ArrowRight } from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { Announcement } from "@/registry/consort/components/announcement";
import { Reveal } from "@/registry/consort/components/reveal";
import { buttonVariants } from "@/registry/consort/ui/button";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

export type HeroProps = React.ComponentProps<"section">;

/**
 * The top of a landing page: what's new, a promise in a few words, a sentence that backs it up,
 * the main action and a second one, and a line that lowers the stakes. It comes in on the first
 * paint, line after line, with Consort's reveal. It sizes itself to its box, not to the screen.
 *
 * A block: its words and links are written here, to be edited in place.
 */
export function Hero({ className, ...props }: HeroProps) {
  return (
    <section data-slot="hero" className={cn("@container w-full", className)} {...props}>
      <div className="mx-auto flex max-w-3xl flex-col items-center px-6 py-16 text-center @2xl:py-24">
        <Reveal trigger="load" order={0}>
          <Announcement href="#changelog" badge="New">
            Plans now sync with your calendar
          </Announcement>
        </Reveal>
        <Reveal
          trigger="load"
          order={1}
          render={({ children, ...props }) => <h1 {...props}>{children}</h1>}
          className="mt-6 text-4xl font-semibold tracking-tight text-balance text-consort-fg @xl:text-5xl @3xl:text-6xl"
        >
          Plan the work. Ship the details.
        </Reveal>
        <Reveal
          trigger="load"
          order={2}
          render={<p />}
          className="mt-4 max-w-xl text-base text-pretty text-consort-fg-muted @xl:text-lg"
        >
          A calm workspace for small teams: projects, docs and decisions in one place, out of your
          way until you need them.
        </Reveal>
        <Reveal
          trigger="load"
          order={3}
          className="mt-8 flex w-full max-w-xs flex-col gap-3 @sm:w-auto @sm:max-w-none @sm:flex-row"
        >
          {/*
            Links that look like buttons: `buttonVariants` on an `<a>`, and the Button's glow. In a
            narrow box they stack, as wide as each other.
          */}
          <a
            href="#start"
            className={buttonVariants({ variant: "primary", className: "group/cta pr-3" })}
          >
            <PixelGlow strength={0.22} />
            Start for free
            <ArrowRight
              aria-hidden
              size={16}
              className="transition-transform duration-200 ease-consort-out group-hover/cta:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover/cta:-translate-x-0.5"
            />
          </a>
          <a href="#tour" className={buttonVariants()}>
            <PixelGlow strength={0.11} />
            See how it works
          </a>
        </Reveal>
        <Reveal
          trigger="load"
          order={4}
          render={<p />}
          className="mt-4 text-xs text-consort-fg-subtle"
        >
          Free for teams of up to five. No card needed.
        </Reveal>
      </div>
    </section>
  );
}
