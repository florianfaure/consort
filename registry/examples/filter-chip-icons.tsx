"use client";

import { Clock, Percent, Star, Truck } from "@neume-icons/react";
import { FilterChip, FilterChipGroup } from "@/registry/consort/components/filter-chip";

/** Filters with an icon each: pressed, the check takes the icon's place. */
export default function FilterChipIcons() {
  return (
    <FilterChipGroup aria-label="Refine" defaultValue={["open"]} className="max-w-md">
      <FilterChip value="open" icon={<Clock />}>
        Open now
      </FilterChip>
      <FilterChip value="rated" icon={<Star />}>
        4.5 and up
      </FilterChip>
      <FilterChip value="delivery" icon={<Truck />}>
        Free delivery
      </FilterChip>
      <FilterChip value="deals" icon={<Percent />}>
        Deals
      </FilterChip>
    </FilterChipGroup>
  );
}
