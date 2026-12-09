import type { Playground } from "@/registry/examples/types";

export const dateFieldPlayground: Playground = {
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
      key: "locale",
      label: "Locale",
      options: [
        { value: "en-US", label: "English (US)" },
        { value: "en-GB", label: "English (UK)" },
        { value: "de-DE", label: "German" },
      ],
    },
    {
      key: "state",
      label: "State",
      options: [
        { value: "default", label: "Default" },
        { value: "disabled", label: "Disabled" },
      ],
    },
  ],
  defaults: { size: "md", locale: "en-US", state: "default" },
  code(state) {
    const props = [
      `aria-labelledby="birthday-label"`,
      state.size === "sm" ? `size="sm"` : null,
      state.locale === "en-US" ? null : `locale="${state.locale}"`,
      state.state === "disabled" ? `disabled` : null,
    ].filter(Boolean);
    return `import { DateField } from "@/components/date-field";

<span id="birthday-label">Date of birth</span>
<DateField ${props.join(" ")} />`;
  },
};
