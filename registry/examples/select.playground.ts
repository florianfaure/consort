import type { Playground } from "@/registry/examples/types";

export const selectPlayground: Playground = {
  knobs: [
    {
      key: "size",
      label: "Size",
      options: [
        { value: "md", label: "Medium" },
        { value: "sm", label: "Small" },
      ],
    },
  ],
  defaults: { size: "md" },
  code(state) {
    const trigger =
      state.size === "md" ? `<SelectTrigger>` : `<SelectTrigger size="${state.size}">`;
    return `import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/select";
import { Field, FieldLabel } from "@/components/ui/field";

const themes = [
  { value: "system", label: <><Monitor size={16} />System</> },
  { value: "light", label: <><Sun size={16} />Light</> },
  { value: "dark", label: <><Moon size={16} />Dark</> },
];

<Field>
  <FieldLabel>Theme</FieldLabel>
  <Select items={themes} defaultValue="system">
    ${trigger}
      <SelectValue />
    </SelectTrigger>
    <SelectContent>
      {themes.map((theme) => (
        <SelectItem key={theme.value} value={theme.value}>
          {theme.label}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
</Field>`;
  },
};
