"use client";

import { User } from "@neume-icons/react";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/registry/consort/components/combobox";

type Person = { value: string; label: string; role: string };

const people: Person[] = [
  { value: "ada", label: "Ada Park", role: "Design" },
  { value: "bruno", label: "Bruno Costa", role: "Engineering" },
  { value: "chloe", label: "Chloé Martin", role: "Product" },
  { value: "dev", label: "Dev Raman", role: "Engineering" },
  { value: "elena", label: "Elena Rossi", role: "Research" },
  { value: "felix", label: "Felix Wagner", role: "Design" },
];

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("");
}

export default function ComboboxPeople() {
  return (
    <div className="flex w-72 max-w-full flex-col gap-2">
      <label htmlFor="combobox-people" className="text-sm font-medium text-consort-fg">
        Assignee
      </label>
      <Combobox items={people} defaultValue={people[0]}>
        <ComboboxInput id="combobox-people" placeholder="Search a name" iconStart={<User />} />
        <ComboboxContent>
          <ComboboxEmpty>Nobody by that name.</ComboboxEmpty>
          <ComboboxList>
            {(person: Person) => (
              <ComboboxItem key={person.value} value={person}>
                <span
                  aria-hidden
                  className="grid size-5 shrink-0 place-items-center rounded-full bg-consort-bg-muted font-consort-accent text-[10px] text-consort-fg"
                >
                  {initials(person.label)}
                </span>
                <span className="truncate">{person.label}</span>
                <span className="truncate text-consort-fg-muted">{person.role}</span>
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}
