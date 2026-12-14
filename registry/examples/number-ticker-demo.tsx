"use client";

import * as React from "react";
import { NumberField } from "@/registry/consort/components/number-field";
import { NumberTicker } from "@/registry/consort/components/number-ticker";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/registry/consort/components/segmented-control";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/registry/consort/ui/card";

/** The price of a seat, a month, on each billing. */
const SEAT = { monthly: 24, yearly: 19 };
const USD = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const;

/** A plan's price that rolls as its seats and its billing change. */
export function NumberTickerDemo() {
  const [billing, setBilling] = React.useState<keyof typeof SEAT>("yearly");
  const [seats, setSeats] = React.useState(5);
  const monthly = SEAT[billing] * seats;
  return (
    <Card className="w-80">
      <CardHeader>
        <CardTitle>Team</CardTitle>
        <CardDescription>For studios shipping together.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <SegmentedControl
          aria-label="Billing"
          value={billing}
          onValueChange={(value) => setBilling(value as keyof typeof SEAT)}
          className="w-full"
        >
          <SegmentedControlItem value="monthly">Monthly</SegmentedControlItem>
          <SegmentedControlItem value="yearly">Yearly · −20%</SegmentedControlItem>
        </SegmentedControl>
        <NumberField
          label="Seats"
          min={1}
          max={500}
          value={seats}
          onValueChange={(value) => setSeats(value ?? 1)}
        />
        <div className="flex flex-col gap-1">
          <p className="flex items-baseline gap-1.5">
            <NumberTicker
              value={monthly}
              format={USD}
              className="text-4xl font-semibold tracking-tight"
            />
            <span className="text-sm text-consort-fg-muted">/ month</span>
          </p>
          <p className="text-sm text-consort-fg-muted">
            {billing === "yearly" ? (
              <>
                <NumberTicker value={monthly * 12} format={USD} /> billed yearly
              </>
            ) : (
              "Billed monthly, cancel anytime"
            )}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
