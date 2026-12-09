"use client";

import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/registry/consort/components/hover-card";

const LINKS = {
  springs: {
    title: "Springs, not curves",
    description: "Why a spring feels better than an easing curve, and how to tune one by feel.",
    site: "motion.dev",
  },
  pixels: {
    title: "Drawing on a 16 px grid",
    description: "Icons that stay sharp at small sizes, drawn one pixel at a time.",
    site: "neume.dev",
  },
};

/** Links in a paragraph, each with a preview of the page it leads to. */
export default function HoverCardLinks() {
  return (
    <p className="max-w-sm text-sm leading-7 text-consort-fg-muted">
      Consort leans on <Preview id="springs">springs</Preview> for its motion and on{" "}
      <Preview id="pixels">a pixel grid</Preview> for its accents.
    </p>
  );
}

function Preview({ id, children }: { id: keyof typeof LINKS; children: React.ReactNode }) {
  const link = LINKS[id];
  return (
    <HoverCard>
      <HoverCardTrigger href={`#${id}`}>{children}</HoverCardTrigger>
      <HoverCardContent className="w-64">
        <p className="text-xs text-consort-fg-subtle">{link.site}</p>
        <p className="mt-1 font-medium text-consort-fg">{link.title}</p>
        <p className="mt-1 text-pretty text-consort-fg-muted">{link.description}</p>
      </HoverCardContent>
    </HoverCard>
  );
}
