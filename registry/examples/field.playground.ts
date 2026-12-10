import type { Playground } from "@/registry/examples/types";

export const fieldPlayground: Playground = {
  knobs: [
    {
      key: "state",
      label: "State",
      options: [
        { value: "default", label: "Default" },
        { value: "invalid", label: "Invalid" },
        { value: "disabled", label: "Disabled" },
      ],
    },
    {
      key: "description",
      label: "Description",
      options: [
        { value: "on", label: "On" },
        { value: "off", label: "Off" },
      ],
    },
  ],
  defaults: { state: "default", description: "on" },
  code(state) {
    const props = state.state === "default" ? "" : ` ${state.state}`;
    const description =
      state.description === "on"
        ? `
  <FieldDescription>Your address will be consort.dev/ada-lovelace.</FieldDescription>`
        : "";
    const parts = [state.description === "on" && "FieldDescription", "FieldError", "FieldLabel"];
    return `import { Field, ${parts.filter(Boolean).join(", ")} } from "@/components/ui/field";

<Field${props}>
  <FieldLabel>Username</FieldLabel>
  <Input defaultValue="ada-lovelace" />${description}
  <FieldError>This username is taken. Try another one.</FieldError>
</Field>`;
  },
};
