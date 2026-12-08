"use client";

import { Globe } from "@neume-icons/react";
import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
} from "@/registry/consort/components/combobox";

type Zone = { value: string; label: string };
type Region = { value: string; items: Zone[] };

const regions: Region[] = [
  {
    value: "Europe",
    items: [
      { value: "Europe/Lisbon", label: "Lisbon" },
      { value: "Europe/London", label: "London" },
      { value: "Europe/Paris", label: "Paris" },
      { value: "Europe/Berlin", label: "Berlin" },
      { value: "Europe/Athens", label: "Athens" },
    ],
  },
  {
    value: "Americas",
    items: [
      { value: "America/Los_Angeles", label: "Los Angeles" },
      { value: "America/Chicago", label: "Chicago" },
      { value: "America/New_York", label: "New York" },
      { value: "America/Sao_Paulo", label: "São Paulo" },
    ],
  },
  {
    value: "Asia",
    items: [
      { value: "Asia/Dubai", label: "Dubai" },
      { value: "Asia/Kolkata", label: "Kolkata" },
      { value: "Asia/Singapore", label: "Singapore" },
      { value: "Asia/Tokyo", label: "Tokyo" },
    ],
  },
];

export default function ComboboxGroups() {
  return (
    <div className="flex w-72 max-w-full flex-col gap-2">
      <label htmlFor="combobox-groups" className="text-sm font-medium text-consort-fg">
        Time zone
      </label>
      <Combobox items={regions}>
        <ComboboxInput id="combobox-groups" placeholder="Search a city" iconStart={<Globe />} />
        <ComboboxContent>
          <ComboboxEmpty>No city found.</ComboboxEmpty>
          <ComboboxList>
            {(region: Region, index: number) => (
              <ComboboxGroup key={region.value} items={region.items}>
                {index > 0 && <ComboboxSeparator />}
                <ComboboxLabel>{region.value}</ComboboxLabel>
                <ComboboxCollection>
                  {(zone: Zone) => (
                    <ComboboxItem key={zone.value} value={zone}>
                      {zone.label}
                    </ComboboxItem>
                  )}
                </ComboboxCollection>
              </ComboboxGroup>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}
