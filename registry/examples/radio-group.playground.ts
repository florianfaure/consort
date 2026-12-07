import type { Playground } from "@/registry/examples/types";

export const radioGroupPlayground: Playground = {
  knobs: [
    {
      key: "state",
      label: "State",
      options: [
        { value: "default", label: "Default" },
        { value: "disabled", label: "Disabled" },
      ],
    },
  ],
  defaults: { state: "default" },
  code(state) {
    const disabled = state.state === "disabled" ? "\n  disabled" : "";
    return `import { Radio, RadioGroup } from "@/components/radio-group";

<p id="theme">Theme</p>
<RadioGroup aria-labelledby="theme" defaultValue="system"${disabled}>
  <Radio value="system">System</Radio>
  <Radio value="light">Light</Radio>
  <Radio value="dark">Dark</Radio>
</RadioGroup>`;
  },
};
