"use client";

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/registry/consort/components/combobox";
import { Field, FieldLabel } from "@/registry/consort/ui/field";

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
    <Field className="w-80 max-w-full">
      <FieldLabel>Labels</FieldLabel>
      <Combobox items={labels} multiple defaultValue={["Design", "Accessibility"]}>
        <ComboboxInput placeholder="Add a label" />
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
    </Field>
  );
}
