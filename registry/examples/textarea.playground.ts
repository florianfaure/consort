import type { Playground } from "@/registry/examples/types";

export const textareaPlayground: Playground = {
  knobs: [
    {
      key: "limit",
      label: "Limit",
      options: [
        { value: "none", label: "None" },
        { value: "280", label: "280" },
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
      key: "resize",
      label: "Resize",
      options: [
        { value: "on", label: "On" },
        { value: "off", label: "Off" },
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
  defaults: { limit: "none", button: "none", resize: "on", state: "default" },
  code(state) {
    const props = [
      `placeholder="What could we do better?"`,
      state.button === "copy" ? `defaultValue="The export button is hard to find."` : null,
      state.limit === "280" ? `maxLength={280}` : null,
      state.button === "clear" ? `clearable` : null,
      state.button === "copy" ? `copyable` : null,
      state.resize === "off" ? `resizable={false}` : null,
      state.state === "invalid" ? `aria-invalid` : null,
      state.state === "disabled" ? `disabled` : null,
    ].filter(Boolean);
    return `import { Textarea } from "@/components/textarea";
import { Field, FieldLabel } from "@/components/ui/field";

<Field>
  <FieldLabel>Feedback</FieldLabel>
  <Textarea
    ${props.join("\n    ")}
  />
</Field>`;
  },
};
