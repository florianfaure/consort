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
      state.size === "md"
        ? `<SelectTrigger id="theme">`
        : `<SelectTrigger id="theme" size="${state.size}">`;
    return `import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/select";

const themes = [
  { value: "system", label: <><Monitor />System</> },
  { value: "light", label: <><Sun />Light</> },
  { value: "dark", label: <><Moon />Dark</> },
];

<label htmlFor="theme">Theme</label>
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
</Select>`;
  },
};
