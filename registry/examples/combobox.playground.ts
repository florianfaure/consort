import type { Playground } from "@/registry/examples/types";

export const comboboxPlayground: Playground = {
  knobs: [
    {
      key: "selection",
      label: "Selection",
      options: [
        { value: "one", label: "One" },
        { value: "several", label: "Several" },
      ],
    },
    {
      key: "overflow",
      label: "Overflow",
      options: [
        { value: "wrap", label: "Wrap" },
        { value: "scroll", label: "Scroll" },
      ],
    },
    {
      key: "size",
      label: "Size",
      options: [
        { value: "md", label: "Medium" },
        { value: "sm", label: "Small" },
      ],
    },
    {
      key: "state",
      label: "State",
      options: [
        { value: "default", label: "Default" },
        { value: "invalid", label: "Invalid" },
        { value: "disabled", label: "Disabled" },
      ],
    },
  ],
  defaults: { selection: "one", overflow: "wrap", size: "md", state: "default" },
  code(state) {
    const props = [
      state.selection === "several"
        ? `placeholder="Add a country"`
        : `placeholder="Search a country"`,
      state.selection === "several" && state.overflow === "scroll" ? "wrap={false}" : null,
      state.size === "md" ? null : `size="${state.size}"`,
      state.state === "invalid" ? "aria-invalid" : null,
      state.state === "disabled" ? "disabled" : null,
    ].filter(Boolean);
    return `import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/combobox";
import { Field, FieldLabel } from "@/components/ui/field";

const countries = ["Argentina", "Australia", "Brazil", "Canada", /* … */];

<Field>
  <FieldLabel>Country</FieldLabel>
  ${state.selection === "several" ? "<Combobox items={countries} multiple>" : "<Combobox items={countries}>"}
    <ComboboxInput ${props.join(" ")} />
    <ComboboxContent>
      <ComboboxEmpty>No country found.</ComboboxEmpty>
      <ComboboxList>
        {(country) => (
          <ComboboxItem key={country} value={country}>
            {country}
          </ComboboxItem>
        )}
      </ComboboxList>
    </ComboboxContent>
  </Combobox>
</Field>`;
  },
};
