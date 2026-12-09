"use client";

import { Avatar } from "@/registry/consort/ui/avatar";
import { Button } from "@/registry/consort/ui/button";
import { Skeleton } from "@/registry/consort/ui/skeleton";
import { PEOPLE } from "@/registry/examples/people";
import type { PlaygroundState } from "@/registry/examples/types";

export function SkeletonDemo({ state }: { state: PlaygroundState }) {
  const loading = state.state !== "loaded";
  const person = PEOPLE[0];
  return (
    <div className="flex w-80 max-w-full items-center gap-3">
      <Skeleton loading={loading} className="rounded-full">
        <Avatar size="lg" src={person.src} name={person.name} />
      </Skeleton>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <Skeleton loading={loading}>
          <p className="text-sm font-medium text-consort-fg">{person.name}</p>
        </Skeleton>
        <Skeleton loading={loading}>
          <p className="text-sm text-consort-fg-muted">Product designer</p>
        </Skeleton>
      </div>
      <Skeleton loading={loading} className="rounded-consort-md">
        <Button size="sm">Follow</Button>
      </Skeleton>
    </div>
  );
}
