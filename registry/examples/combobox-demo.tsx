"use client";

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  type ComboboxInputProps,
} from "@/registry/consort/components/combobox";
import { Field, FieldLabel } from "@/registry/consort/ui/field";
import type { PlaygroundState } from "@/registry/examples/types";

const countries = [
  "Argentina",
  "Australia",
  "Brazil",
  "Canada",
  "Denmark",
  "France",
  "Germany",
  "India",
  "Italy",
  "Japan",
  "Mexico",
  "Netherlands",
  "Norway",
  "Portugal",
  "South Korea",
  "Spain",
  "Sweden",
  "United Kingdom",
  "United States",
];

export function ComboboxDemo({ state }: { state: PlaygroundState }) {
  return (
    <Field className="w-72 max-w-full">
      <FieldLabel>Country</FieldLabel>
      <Combobox
        // A fresh field when the selection changes, so its value has the right shape.
        key={`${state.selection}-${state.overflow}`}
        items={countries}
        multiple={state.selection === "several"}
        defaultValue={
          state.selection !== "several"
            ? undefined
            : state.overflow === "scroll"
              ? ["France", "Japan", "Brazil", "Norway", "Canada"]
              : ["France", "Japan"]
        }
      >
        <ComboboxInput
          placeholder={state.selection === "several" ? "Add a country" : "Search a country"}
          size={state.size as ComboboxInputProps["size"]}
          wrap={state.overflow !== "scroll"}
          aria-invalid={state.state === "invalid" || undefined}
          disabled={state.state === "disabled"}
        />
        <ComboboxContent>
          <ComboboxEmpty>No country found.</ComboboxEmpty>
          <ComboboxList>
            {(country: string) => (
              <ComboboxItem key={country} value={country}>
                {country}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}
