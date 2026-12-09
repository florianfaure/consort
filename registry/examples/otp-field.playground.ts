import type { Playground } from "@/registry/examples/types";

export const otpFieldPlayground: Playground = {
  knobs: [
    {
      key: "length",
      label: "Length",
      options: [
        { value: "6", label: "6" },
        { value: "4", label: "4" },
      ],
    },
    {
      key: "result",
      label: "Result",
      options: [
        { value: "valid", label: "Valid" },
        { value: "invalid", label: "Invalid" },
      ],
    },
    {
      key: "mask",
      label: "Mask",
      options: [
        { value: "off", label: "Off" },
        { value: "on", label: "On" },
      ],
    },
  ],
  defaults: { length: "6", result: "valid", mask: "off" },
  code(state) {
    const props = [
      state.length === "4" ? `length={4}` : null,
      state.mask === "on" ? `mask` : null,
      `onValueComplete={verify}`,
      `status={status}`,
    ].filter(Boolean);
    return `import { OTPField } from "@/components/otp-field";

<OTPField ${props.join(" ")} />`;
  },
};
