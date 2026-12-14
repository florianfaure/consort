"use client";

import * as React from "react";
import { NumberTicker } from "@/registry/consort/components/number-ticker";
import { Card } from "@/registry/consort/ui/card";

/** A step of a random walk, kept within bounds. */
const walk = (value: number, by: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value + (Math.random() - 0.4) * by));

/** A live dashboard: three figures that tick as new data comes in, each in its own format. */
export default function NumberTickerStats() {
  const [stats, setStats] = React.useState({
    revenue: 48_210.5,
    users: 12_840,
    conversion: 0.0342,
  });

  React.useEffect(() => {
    const timer = setInterval(() => {
      if (document.hidden) return;
      setStats((current) => ({
        revenue: walk(current.revenue, 900, 40_000, 99_000),
        users: Math.round(walk(current.users, 1_400, 9_000, 1_400_000)),
        conversion: walk(current.conversion, 0.004, 0.01, 0.09),
      }));
    }, 2400);
    return () => clearInterval(timer);
  }, []);

  const figures = [
    {
      label: "Revenue",
      value: stats.revenue,
      format: { style: "currency", currency: "EUR" } as const,
    },
    {
      label: "Active users",
      value: stats.users,
      format: { notation: "compact", maximumFractionDigits: 1 } as const,
    },
    {
      label: "Conversion",
      value: stats.conversion,
      format: { style: "percent", minimumFractionDigits: 2 } as const,
    },
  ];

  return (
    <div className="grid w-full max-w-xl grid-cols-1 gap-3 sm:grid-cols-3">
      {figures.map((figure) => (
        <Card key={figure.label} className="gap-1 px-4">
          <span className="text-sm text-consort-fg-muted">{figure.label}</span>
          <NumberTicker
            value={figure.value}
            format={figure.format}
            locale="en-US"
            className="text-2xl font-semibold tracking-tight"
          />
        </Card>
      ))}
    </div>
  );
}
