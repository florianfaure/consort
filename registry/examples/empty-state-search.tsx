"use client";

import * as React from "react";
import { Search } from "@neume-icons/react";
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateTitle,
} from "@/registry/consort/components/empty-state";
import { Input } from "@/registry/consort/components/input";
import { Avatar } from "@/registry/consort/ui/avatar";
import { Button } from "@/registry/consort/ui/button";

const people = [
  { name: "Maya Chen", email: "maya@example.com" },
  { name: "Léo Martin", email: "leo@example.com" },
  { name: "Sara Okafor", email: "sara@example.com" },
  { name: "Tom Becker", email: "tom@example.com" },
];

/** A search through a team: when nothing matches, the empty state rises in where the list was. */
export default function EmptyStateSearch() {
  const [query, setQuery] = React.useState("");
  const field = React.useRef<HTMLInputElement>(null);
  const needle = query.trim().toLowerCase();
  const found = people.filter(
    (person) =>
      person.name.toLowerCase().includes(needle) || person.email.toLowerCase().includes(needle),
  );
  return (
    <div className="flex h-80 w-80 flex-col gap-3">
      <Input
        ref={field}
        aria-label="Search people"
        placeholder="Search people"
        iconStart={<Search />}
        clearable
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {found.length > 0 ? (
        <ul className="flex flex-col">
          {found.map((person) => (
            <li key={person.email} className="flex items-center gap-3 px-1 py-2">
              <Avatar name={person.name} size="sm" />
              <div className="flex min-w-0 flex-col">
                <span className="text-sm font-medium text-consort-fg">{person.name}</span>
                <span className="text-xs text-consort-fg-muted">{person.email}</span>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon={<Search />} className="py-6">
          <EmptyStateTitle>No one found</EmptyStateTitle>
          <EmptyStateDescription>
            Nobody on the team matches “{query.trim()}”. Check the spelling, or search by email.
          </EmptyStateDescription>
          <EmptyStateActions>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setQuery("");
                // The button leaves with the empty state: the focus goes back to the field.
                field.current?.focus();
              }}
            >
              Clear search
            </Button>
          </EmptyStateActions>
        </EmptyState>
      )}
    </div>
  );
}
