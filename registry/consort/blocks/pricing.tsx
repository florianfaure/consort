"use client";

import * as React from "react";
import { Check } from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { NumberTicker } from "@/registry/consort/components/number-ticker";
import { Reveal } from "@/registry/consort/components/reveal";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/registry/consort/components/segmented-control";
import { Badge } from "@/registry/consort/ui/badge";
import { buttonVariants } from "@/registry/consort/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/registry/consort/ui/card";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

type Billing = "monthly" | "yearly";

/** The plans, cheapest first. Prices are per seat and per month, on each billing. */
const PLANS = [
  {
    name: "Starter",
    text: "For a few people getting organised.",
    price: { monthly: 0, yearly: 0 },
    unit: "free for up to 3 people",
    features: ["Unlimited projects", "Boards, lists and docs", "7 days of history"],
    action: { label: "Start for free", href: "#start" },
  },
  {
    name: "Team",
    text: "For teams that plan and ship together.",
    price: { monthly: 12, yearly: 10 },
    unit: "per seat, per month",
    lead: "Everything in Starter, and",
    features: [
      "Unlimited people",
      "Guests and shared links",
      "A year of history",
      "Priority support",
    ],
    action: { label: "Try it for 14 days", href: "#trial" },
    recommended: true,
  },
  {
    name: "Business",
    text: "For companies with a lot to keep in order.",
    price: { monthly: 24, yearly: 20 },
    unit: "per seat, per month",
    lead: "Everything in Team, and",
    features: ["Single sign-on", "Roles and audit log", "Unlimited history", "A person to call"],
    action: { label: "Talk to us", href: "#sales" },
  },
];

/** What a year saves against twelve months, rounded, for the badge beside the billing. */
const SAVING = Math.round((1 - PLANS[1].price.yearly / PLANS[1].price.monthly) * 100);
const USD = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const;

export type PricingProps = React.ComponentProps<"section">;

/**
 * Three plans side by side under a heading, with the billing to pick: monthly or yearly. As it
 * changes, every price rolls like an odometer to its new figure, and the line under it says how
 * it is billed. The plan to recommend stands above the others, on an elevated card. The heading
 * and then the plans come in as they scroll into view, in a cascade.
 *
 * A block: its plans and words are written here, to be edited in place.
 */
export function Pricing({ className, ...props }: PricingProps) {
  const heading = React.useId();
  const [billing, setBilling] = React.useState<Billing>("yearly");

  return (
    <section
      data-slot="pricing"
      aria-labelledby={heading}
      className={cn("@container w-full", className)}
      {...props}
    >
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-10 px-6 py-16 @2xl:py-24">
        <Reveal className="flex max-w-xl flex-col items-center gap-3 text-center">
          <p className="font-consort-accent text-sm text-consort-fg-muted">Pricing</p>
          <h2
            id={heading}
            className="text-3xl font-semibold tracking-tight text-balance text-consort-fg @xl:text-4xl"
          >
            Plans that grow with the team
          </h2>
          <p className="text-base text-pretty text-consort-fg-muted">
            Start free, add people when you need them, and pay only for the seats you use.
          </p>
        </Reveal>

        <Reveal order={1} className="flex items-center gap-3">
          <SegmentedControl
            aria-label="Billing"
            value={billing}
            onValueChange={(value) => setBilling(value as Billing)}
          >
            <SegmentedControlItem value="monthly">Monthly</SegmentedControlItem>
            <SegmentedControlItem value="yearly">Yearly</SegmentedControlItem>
          </SegmentedControl>
          <Badge tone="positive">Save {SAVING}%</Badge>
        </Reveal>

        <ul className="grid w-full max-w-md gap-4 @3xl:max-w-none @3xl:grid-cols-3 @3xl:items-start">
          {PLANS.map((plan, index) => (
            <Reveal key={plan.name} order={index + 2} render={<li />} className="flex">
              <Plan plan={plan} billing={billing} />
            </Reveal>
          ))}
        </ul>

        <Reveal className="max-w-xl text-center text-sm text-pretty text-consort-fg-muted">
          Prices in US dollars, before tax. Every plan has unlimited projects and the apps for
          iPhone and Android.
        </Reveal>
      </div>
    </section>
  );
}

function Plan({ plan, billing }: { plan: (typeof PLANS)[number]; billing: Billing }) {
  const title = React.useId();
  const price = plan.price[billing];
  const free = plan.price.monthly === 0;
  const recommended = plan.recommended === true;

  return (
    <Card
      variant={recommended ? "elevated" : "outline"}
      aria-labelledby={title}
      className={cn("flex-1 gap-6 pt-5 pb-5", recommended && "@3xl:-my-3 @3xl:py-8")}
    >
      <CardHeader>
        <CardTitle id={title} render={({ children, ...rest }) => <h3 {...rest}>{children}</h3>}>
          {plan.name}
        </CardTitle>
        <CardDescription>{plan.text}</CardDescription>
        {recommended && (
          <CardAction>
            <Badge>Most popular</Badge>
          </CardAction>
        )}
      </CardHeader>

      <CardContent className="flex flex-col gap-1">
        <p className="flex items-baseline gap-2">
          <NumberTicker
            value={price}
            format={USD}
            locale="en-US"
            className="text-4xl font-semibold tracking-tight text-consort-fg"
          />
          <span className="text-sm text-consort-fg-muted">{plan.unit}</span>
        </p>
        <p className="text-sm text-consort-fg-muted">
          {free
            ? "No card needed."
            : billing === "yearly"
              ? `${USD_FORMAT.format(price * 12)} a seat, billed once a year.`
              : "Billed each month. Cancel any time."}
        </p>
      </CardContent>

      <CardFooter>
        <a
          href={plan.action.href}
          className={buttonVariants({
            variant: recommended ? "primary" : "secondary",
            className: "w-full",
          })}
        >
          <PixelGlow strength={recommended ? 0.22 : 0.11} />
          {plan.action.label}
        </a>
      </CardFooter>

      <CardContent className="flex flex-col gap-3 border-t border-consort-border pt-5">
        {plan.lead && <p className="text-sm font-medium text-consort-fg">{plan.lead}</p>}
        <ul className="flex flex-col gap-2.5">
          {plan.features.map((feature) => (
            <li key={feature} className="flex items-start gap-2 text-sm text-consort-fg-muted">
              <Check size={16} aria-hidden className="mt-0.5 shrink-0 text-consort-fg" />
              {feature}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

const USD_FORMAT = new Intl.NumberFormat("en-US", USD);
