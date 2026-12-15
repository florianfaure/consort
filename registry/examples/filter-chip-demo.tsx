"use client";

import * as React from "react";
import { FilterChip, FilterChipGroup } from "@/registry/consort/components/filter-chip";
import { Button } from "@/registry/consort/ui/button";

const TOPICS = [
  { value: "design", label: "Design", count: 12 },
  { value: "engineering", label: "Engineering", count: 8 },
  { value: "research", label: "Research", count: 5 },
  { value: "product", label: "Product", count: 7 },
  { value: "marketing", label: "Marketing", count: 3 },
];

const TOTAL = TOPICS.reduce((sum, topic) => sum + topic.count, 0);

export function FilterChipDemo() {
  const [topics, setTopics] = React.useState<string[]>(["design"]);
  const shown = topics.length
    ? TOPICS.filter((topic) => topics.includes(topic.value)).reduce((sum, t) => sum + t.count, 0)
    : TOTAL;
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <FilterChipGroup aria-label="Topics" value={topics} onValueChange={setTopics}>
        {TOPICS.map((topic) => (
          <FilterChip key={topic.value} value={topic.value} count={topic.count}>
            {topic.label}
          </FilterChip>
        ))}
      </FilterChipGroup>
      <div className="flex h-8 items-center justify-between text-sm text-consort-fg-muted">
        <p aria-live="polite">
          {shown} of {TOTAL} posts
        </p>
        {topics.length > 0 && (
          <Button variant="ghost" size="sm" onClick={() => setTopics([])}>
            Clear
          </Button>
        )}
      </div>
    </div>
  );
}
