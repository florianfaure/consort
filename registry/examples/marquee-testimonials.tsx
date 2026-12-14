"use client";

import { Marquee } from "@/registry/consort/components/marquee";
import { Avatar } from "@/registry/consort/ui/avatar";
import { Card } from "@/registry/consort/ui/card";

const QUOTES = [
  { name: "Ada", role: "Design lead", quote: "It feels finished the moment it lands." },
  { name: "Bruno", role: "Frontend", quote: "The springs are tuned. I stopped tweaking them." },
  { name: "Chloe", role: "Founder", quote: "Our dashboard finally feels alive." },
  { name: "Dev", role: "Engineer", quote: "Keyboard support I didn't have to write." },
  { name: "Elena", role: "Product", quote: "Small touches our users actually noticed." },
  { name: "Felix", role: "Indie maker", quote: "Copied the source, shipped the same day." },
];

function Quote({ quote, name, role }: (typeof QUOTES)[number]) {
  return (
    <Card render={<figure />} className="w-64 gap-3 px-4">
      <blockquote className="text-sm text-consort-fg">“{quote}”</blockquote>
      <figcaption className="flex items-center gap-2">
        <Avatar src={`/avatars/${name.toLowerCase()}.svg`} name={name} size="sm" />
        <span className="text-xs">
          <span className="font-medium text-consort-fg">{name}</span>
          <span className="text-consort-fg-muted"> · {role}</span>
        </span>
      </figcaption>
    </Card>
  );
}

/** A wall of quotes: two rows running opposite ways, the second a little slower. */
export default function MarqueeTestimonials() {
  return (
    <div className="flex w-full min-w-0 flex-col gap-3">
      <Marquee aria-label="What people say" className="py-1">
        {QUOTES.slice(0, 3).map((each) => (
          <Quote key={each.name} {...each} />
        ))}
      </Marquee>
      <Marquee aria-label="What more people say" reverse speed={30} className="py-1">
        {QUOTES.slice(3).map((each) => (
          <Quote key={each.name} {...each} />
        ))}
      </Marquee>
    </div>
  );
}
