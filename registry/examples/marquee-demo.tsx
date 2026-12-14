"use client";

import { Anchor, Anvil, Globe, Leaf, Lightbulb, Mountain, Rocket, Wind } from "@neume-icons/react";
import { Marquee } from "@/registry/consort/components/marquee";
import { SPEEDS } from "@/registry/examples/marquee.playground";
import type { PlaygroundState } from "@/registry/examples/types";

const CUSTOMERS = [
  { name: "Northwind", icon: <Wind /> },
  { name: "Lumen", icon: <Lightbulb /> },
  { name: "Atlas", icon: <Globe /> },
  { name: "Forge", icon: <Anvil /> },
  { name: "Harbor", icon: <Anchor /> },
  { name: "Fernway", icon: <Leaf /> },
  { name: "Summit", icon: <Mountain /> },
  { name: "Liftoff", icon: <Rocket /> },
];

/** A strip of customers' marks under a landing page's hero. */
export function MarqueeDemo({ state }: { state: PlaygroundState }) {
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-5">
      <p className="text-sm text-consort-fg-muted">Trusted by teams who ship with care</p>
      <Marquee
        aria-label="Customers"
        speed={SPEEDS[state.speed]}
        reverse={state.direction === "reverse"}
        className="w-full [--marquee-gap:2.5rem]"
      >
        {CUSTOMERS.map((customer) => (
          <span
            key={customer.name}
            className="flex h-10 items-center gap-2 font-consort-accent text-lg text-consort-fg-muted"
          >
            {customer.icon}
            {customer.name}
          </span>
        ))}
      </Marquee>
    </div>
  );
}
