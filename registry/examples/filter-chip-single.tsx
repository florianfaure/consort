"use client";

import { FilterChip, FilterChipGroup } from "@/registry/consort/components/filter-chip";

/** One at a time: picking a period lets go of the last one. */
export default function FilterChipSingle() {
  return (
    <FilterChipGroup aria-label="Period" multiple={false} defaultValue={["week"]}>
      <FilterChip value="today">Today</FilterChip>
      <FilterChip value="week">This week</FilterChip>
      <FilterChip value="month">This month</FilterChip>
      <FilterChip value="year">This year</FilterChip>
    </FilterChipGroup>
  );
}
