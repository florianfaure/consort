"use client";

import * as React from "react";
import { Accessibility, Keyboard, Layers, Moon, Users, Zap } from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { Reveal } from "@/registry/consort/components/reveal";
import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/consort/ui/card";

/** What the product does, one card each. Edit them in place: an icon, a title, a sentence. */
const FEATURES = [
  {
    icon: Zap,
    title: "Fast by default",
    text: "Every view opens before you've finished the click, even with years of projects in it.",
  },
  {
    icon: Keyboard,
    title: "Keys for everything",
    text: "Move, assign and close work without leaving the keyboard. The shortcuts show as you go.",
  },
  {
    icon: Users,
    title: "Made for small teams",
    text: "One shared space, clear owners, and no settings to learn before the first task.",
  },
  {
    icon: Layers,
    title: "Docs next to the work",
    text: "Write the plan where it's done. Decisions stay linked to the tasks they shaped.",
  },
  {
    icon: Moon,
    title: "Quiet notifications",
    text: "A daily digest instead of a stream of pings. Only what needs you comes at once.",
  },
  {
    icon: Accessibility,
    title: "Open to everyone",
    text: "Readable in light and dark, usable with a screen reader, a keyboard or a finger.",
  },
];

export type FeaturesProps = React.ComponentProps<"section">;

/**
 * What a product does, in a grid of cards under a heading: an icon, a title in the pixel accent,
 * a sentence. One column in a narrow box, two, then three as it widens. The heading and then the
 * cards come in as they scroll into view, in a cascade.
 *
 * A block: its words are written here, to be edited in place.
 */
export function Features({ className, ...props }: FeaturesProps) {
  const heading = React.useId();
  return (
    <section
      data-slot="features"
      aria-labelledby={heading}
      className={cn("@container w-full", className)}
      {...props}
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-10 px-6 py-16 @2xl:py-24">
        <Reveal className="flex max-w-xl flex-col gap-3">
          <p className="font-consort-accent text-sm text-consort-fg-muted">Features</p>
          <h2
            id={heading}
            className="text-3xl font-semibold tracking-tight text-balance text-consort-fg @xl:text-4xl"
          >
            Everything in its place
          </h2>
          <p className="text-base text-pretty text-consort-fg-muted">
            The few things a team needs to plan, decide and ship, each made to stay out of the way.
          </p>
        </Reveal>
        <ul className="grid gap-4 @xl:grid-cols-2 @4xl:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <Reveal key={title} render={<li />} className="flex">
              <Card className="flex-1 gap-3">
                <span
                  aria-hidden
                  className="mx-4 flex size-9 items-center justify-center rounded-consort-md bg-consort-bg-muted text-consort-fg"
                >
                  <Icon size={20} />
                </span>
                <CardHeader>
                  <CardTitle render={({ children, ...props }) => <h3 {...props}>{children}</h3>}>
                    {title}
                  </CardTitle>
                  <CardDescription>{text}</CardDescription>
                </CardHeader>
              </Card>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
