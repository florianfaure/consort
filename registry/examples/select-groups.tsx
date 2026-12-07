"use client";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/registry/consort/components/select";

const zones = [
  {
    region: "Europe",
    items: [
      { value: "Europe/London", label: "London" },
      { value: "Europe/Paris", label: "Paris" },
      { value: "Europe/Berlin", label: "Berlin" },
    ],
  },
  {
    region: "Americas",
    items: [
      { value: "America/New_York", label: "New York" },
      { value: "America/Chicago", label: "Chicago" },
      { value: "America/Los_Angeles", label: "Los Angeles" },
    ],
  },
  {
    region: "Asia",
    items: [
      { value: "Asia/Tokyo", label: "Tokyo" },
      { value: "Asia/Singapore", label: "Singapore" },
      { value: "Asia/Kolkata", label: "Kolkata", disabled: true },
    ],
  },
];

const items = zones.flatMap((zone) => zone.items);

export default function SelectGroups() {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="select-groups-zone" className="text-sm font-medium text-consort-fg">
        Time zone
      </label>
      <Select items={items}>
        <SelectTrigger id="select-groups-zone" className="w-56">
          <SelectValue placeholder="Pick a time zone" />
        </SelectTrigger>
        <SelectContent>
          {zones.map((zone, index) => (
            <SelectGroup key={zone.region}>
              {index > 0 ? <SelectSeparator /> : null}
              <SelectLabel>{zone.region}</SelectLabel>
              {zone.items.map((item) => (
                <SelectItem key={item.value} value={item.value} disabled={item.disabled}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
