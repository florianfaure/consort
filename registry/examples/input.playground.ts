import type { Playground } from "@/registry/examples/types";

export const inputPlayground: Playground = {
  knobs: [
    {
      key: "size",
      label: "Size",
      options: [
        { value: "md", label: "Medium" },
        { value: "sm", label: "Small" },
      ],
    },
    {
      key: "icon",
      label: "Icon",
      options: [
        { value: "none", label: "None" },
        { value: "start", label: "Start" },
        { value: "end", label: "End" },
      ],
    },
    {
      key: "button",
      label: "Button",
      options: [
        { value: "none", label: "None" },
        { value: "clear", label: "Clear" },
        { value: "copy", label: "Copy" },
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
  defaults: { size: "md", icon: "none", button: "none", state: "default" },
  code(state) {
    const props = [
      `type="email"`,
      `placeholder="you@example.com"`,
      state.button === "copy" ? `defaultValue="ada@example.com"` : null,
      state.size === "md" ? null : `size="${state.size}"`,
      state.icon === "start" ? `iconStart={<Mail />}` : null,
      state.icon === "end" ? `iconEnd={<AtSign />}` : null,
      state.button === "clear" ? `clearable` : null,
      state.button === "copy" ? `copyable` : null,
      state.state === "invalid" ? `aria-invalid` : null,
      state.state === "disabled" ? `disabled` : null,
    ].filter(Boolean);
    const icons = {
      none: "",
      start: 'import { Mail } from "@neume-icons/react";\n',
      end: 'import { AtSign } from "@neume-icons/react";\n',
    }[state.icon];
    return `${icons}import { Input } from "@/components/input";
import { Field, FieldLabel } from "@/components/ui/field";

<Field>
  <FieldLabel>Email</FieldLabel>
  <Input
    ${props.join("\n    ")}
  />
</Field>`;
  },
};
