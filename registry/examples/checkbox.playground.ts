import type { Playground } from "@/registry/examples/types";

export const checkboxPlayground: Playground = {
  knobs: [
    {
      key: "checked",
      label: "Checked",
      options: [
        { value: "off", label: "Off" },
        { value: "on", label: "On" },
        { value: "mixed", label: "Mixed" },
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
  defaults: { checked: "off", state: "default" },
  code(state) {
    const props = [
      state.checked === "on" ? "defaultChecked" : null,
      state.checked === "mixed" ? "indeterminate" : null,
      state.state === "invalid" ? "aria-invalid" : null,
      state.state === "disabled" ? "disabled" : null,
    ].filter(Boolean);
    const attrs = props.length ? " " + props.join(" ") : "";
    return `import { Checkbox } from "@/components/checkbox";

<Checkbox${attrs}>Email me about product updates</Checkbox>`;
  },
};
