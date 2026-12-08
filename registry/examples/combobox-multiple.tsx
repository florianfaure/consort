"use client";

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/registry/consort/components/combobox";

const labels = [
  "Accessibility",
  "Bug",
  "Design",
  "Docs",
  "Feature",
  "Good first issue",
  "Motion",
  "Performance",
  "Refactor",
  "Security",
  "Tests",
];

export default function ComboboxMultiple() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-2">
      <label htmlFor="combobox-multiple" className="text-sm font-medium text-consort-fg">
        Labels
      </label>
      <Combobox items={labels} multiple defaultValue={["Design", "Accessibility"]}>
        <ComboboxInput id="combobox-multiple" placeholder="Add a label" />
        <ComboboxContent>
          <ComboboxEmpty>No label found.</ComboboxEmpty>
          <ComboboxList>
            {(label: string) => (
              <ComboboxItem key={label} value={label}>
                {label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}
