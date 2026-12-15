import type { Playground } from "@/registry/examples/types";

export const filterChipPlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import { FilterChip, FilterChipGroup } from "@/components/filter-chip";

<FilterChipGroup aria-label="Topics" value={topics} onValueChange={setTopics}>
  <FilterChip value="design" count={12}>Design</FilterChip>
  <FilterChip value="engineering" count={8}>Engineering</FilterChip>
  <FilterChip value="research" count={5}>Research</FilterChip>
</FilterChipGroup>`;
  },
};
