"use client";

import { Peek, PeekContent, PeekTrigger } from "@/registry/consort/components/peek";
import { Avatar } from "@/registry/consort/ui/avatar";
import { Button } from "@/registry/consort/ui/button";

/** A small card with a button in it: Tab goes from the word into the card. */
export default function PeekCard() {
  return (
    <p className="max-w-sm text-base leading-7 text-pretty text-consort-fg-muted">
      The icons are drawn by{" "}
      <Peek>
        <PeekTrigger>the person next door</PeekTrigger>
        <PeekContent className="w-64">
          <div className="flex items-center gap-3">
            <Avatar name="Mira Okafor" size="lg" />
            <div className="min-w-0">
              <p className="font-consort-accent text-base leading-6">Mira Okafor</p>
              <p className="text-consort-fg-muted">Icon designer</p>
            </div>
          </div>
          <p className="mt-3 text-pretty text-consort-fg-muted">
            Works on a 16 px grid, one pixel at a time.
          </p>
          <Button variant="secondary" size="sm" href="#mira" className="mt-3">
            See the icons
          </Button>
        </PeekContent>
      </Peek>
      , who also picked the typeface.
    </p>
  );
}
