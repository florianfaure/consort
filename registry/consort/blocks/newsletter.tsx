"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "@/registry/consort/components/reveal";
import { SubscribeForm } from "@/registry/consort/components/subscribe-form";
import { Avatar, AvatarGroup } from "@/registry/consort/ui/avatar";

/** A few readers, by name: their initials show. Give them a `src` for a photo. */
const READERS = ["Ada Park", "Noor Haddad", "Léa Martin", "Tomás Ruiz"];

export interface NewsletterProps extends Omit<React.ComponentProps<"section">, "children"> {
  /**
   * Sends the address to your list. Return a promise to show it's being sent; throw an `Error`
   * and its message shows under the field.
   */
  onSubscribe: (email: string) => void | Promise<void>;
}

/**
 * An invitation to a newsletter, on a soft panel: what it is and how often, the Subscribe Form,
 * and a few readers' faces to say others are in. Side by side once the box is wide enough,
 * stacked under that. It comes in as it scrolls into view.
 *
 * A block: its words are written here, to be edited in place; wire `onSubscribe` to your list.
 */
export function Newsletter({ onSubscribe, className, ...props }: NewsletterProps) {
  const heading = React.useId();
  return (
    <section
      data-slot="newsletter"
      aria-labelledby={heading}
      className={cn("@container w-full", className)}
      {...props}
    >
      <Reveal className="mx-auto flex max-w-4xl flex-col gap-6 rounded-consort-xl bg-consort-bg-muted/60 p-6 @xl:p-10 @3xl:flex-row @3xl:items-center @3xl:justify-between @3xl:gap-10">
        <div className="flex max-w-md flex-col gap-2">
          <p className="font-consort-accent text-sm text-consort-fg-muted">The monthly letter</p>
          <h2
            id={heading}
            className="text-2xl font-semibold tracking-tight text-balance text-consort-fg"
          >
            One good email a month
          </h2>
          <p className="text-sm text-pretty text-consort-fg-muted">
            What we shipped, what we learned, and a few links worth your time. Nothing else.
          </p>
        </div>
        <div className="flex w-full flex-col gap-3 @3xl:max-w-sm">
          <SubscribeForm onSubscribe={onSubscribe} />
          <div className="flex items-center gap-2.5 text-xs text-consort-fg-muted">
            <AvatarGroup size="sm" aria-label="Some of our readers">
              {READERS.map((name) => (
                <Avatar key={name} name={name} />
              ))}
            </AvatarGroup>
            <p>Read by 2,400 people. Leave in one click.</p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
