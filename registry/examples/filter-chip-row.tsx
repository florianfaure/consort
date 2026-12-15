"use client";

import { FilterChip, FilterChipGroup } from "@/registry/consort/components/filter-chip";

const CUISINES = [
  "Italian",
  "Japanese",
  "Mexican",
  "Lebanese",
  "Thai",
  "Indian",
  "French",
  "Korean",
  "Ethiopian",
  "Vietnamese",
];

/** A long set on one line, in a narrow place: it scrolls sideways, its edges fading. */
export default function FilterChipRow() {
  return (
    <div className="w-full max-w-xs">
      <FilterChipGroup aria-label="Cuisines" wrap={false} defaultValue={["japanese"]}>
        {CUISINES.map((cuisine) => (
          <FilterChip key={cuisine} value={cuisine.toLowerCase()}>
            {cuisine}
          </FilterChip>
        ))}
      </FilterChipGroup>
    </div>
  );
}
