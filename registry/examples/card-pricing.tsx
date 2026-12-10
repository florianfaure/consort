import { Check } from "@neume-icons/react";
import { Badge } from "@/registry/consort/ui/badge";
import { Button } from "@/registry/consort/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/registry/consort/ui/card";

const PLANS = [
  {
    id: "starter",
    name: "Starter",
    description: "For a side project.",
    price: "€0",
    features: ["3 projects", "1 GB of storage", "Community support"],
    action: "Get started",
  },
  {
    id: "pro",
    name: "Pro",
    description: "For a whole team.",
    price: "€12",
    features: ["Unlimited projects", "100 GB of storage", "Priority support"],
    action: "Upgrade to Pro",
    recommended: true,
  },
];

/** Two plans side by side: the one recommended stands above the page, with a badge. */
export default function CardPricing() {
  return (
    <div className="flex flex-wrap items-stretch justify-center gap-4">
      {PLANS.map((plan) => (
        <Card
          key={plan.id}
          render={<section />}
          variant={plan.recommended ? "elevated" : "outline"}
          aria-labelledby={`plan-${plan.id}`}
          className="w-60"
        >
          <CardHeader>
            <CardTitle id={`plan-${plan.id}`}>{plan.name}</CardTitle>
            <CardDescription>{plan.description}</CardDescription>
            {plan.recommended && (
              <CardAction>
                <Badge>Popular</Badge>
              </CardAction>
            )}
          </CardHeader>
          <CardContent className="flex flex-1 flex-col gap-4">
            <p className="flex items-baseline gap-1">
              <span className="font-consort-accent text-3xl text-consort-fg">{plan.price}</span>
              <span className="text-consort-fg-subtle">a month</span>
            </p>
            <ul className="flex flex-col gap-2 text-consort-fg-muted">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-center gap-2">
                  <Check size={16} aria-hidden className="shrink-0 text-consort-fg" />
                  {feature}
                </li>
              ))}
            </ul>
          </CardContent>
          <CardFooter>
            <Button
              variant={plan.recommended ? "primary" : "secondary"}
              size="sm"
              className="w-full"
            >
              {plan.action}
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
