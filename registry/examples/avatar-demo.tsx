"use client";

import { Avatar, AvatarGroup } from "@/registry/consort/ui/avatar";
import { PEOPLE } from "@/registry/examples/people";
import type { PlaygroundState } from "@/registry/examples/types";

export function AvatarDemo({ state }: { state: PlaygroundState }) {
  const size = (state.size ?? "md") as "sm" | "md" | "lg";
  if (state.show === "group") {
    return (
      <AvatarGroup size={size} max={4} aria-label="Shared with">
        {PEOPLE.map((person) => (
          <Avatar key={person.name} src={person.src} name={person.name} />
        ))}
      </AvatarGroup>
    );
  }
  return (
    <div className="flex items-center gap-4">
      <Avatar size={size} src={PEOPLE[0].src} name={PEOPLE[0].name} />
      <Avatar size={size} name="Bruno Costa" />
      <Avatar size={size} />
    </div>
  );
}
