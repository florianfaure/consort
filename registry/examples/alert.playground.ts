import type { Playground } from "@/registry/examples/types";

const MESSAGES: Record<string, [string, string]> = {
  neutral: [
    "Scheduled maintenance",
    "The dashboard will be read-only on Sunday, from 2 to 4 am UTC.",
  ],
  positive: [
    "Payment received",
    "Invoice INV-0142 is paid. A receipt is on its way to your inbox.",
  ],
  warning: [
    "Your trial ends in 3 days",
    "Add a payment method to keep your projects and their history.",
  ],
  negative: [
    "Deploy failed",
    "The build stopped at step 3 of 5: a test in checkout.spec.ts failed.",
  ],
};

export const alertPlayground: Playground = {
  knobs: [
    {
      key: "tone",
      label: "Tone",
      options: [
        { value: "neutral", label: "Neutral" },
        { value: "positive", label: "Positive" },
        { value: "warning", label: "Warning" },
        { value: "negative", label: "Negative" },
      ],
    },
    {
      key: "variant",
      label: "Variant",
      options: [
        { value: "soft", label: "Soft" },
        { value: "outline", label: "Outline" },
      ],
    },
    {
      key: "dismiss",
      label: "Dismiss",
      options: [
        { value: "off", label: "Off" },
        { value: "on", label: "On" },
      ],
    },
  ],
  defaults: { tone: "warning", variant: "soft", dismiss: "off" },
  code(state) {
    const [title, description] = MESSAGES[state.tone];
    const props = [
      state.tone !== "neutral" && `tone="${state.tone}"`,
      state.variant !== "soft" && `variant="${state.variant}"`,
      state.dismiss === "on" && "onDismiss={() => setShown(false)}",
    ].filter(Boolean);
    return `import { Alert, AlertDescription, AlertTitle } from "@/components/alert";

<Alert${props.length ? ` ${props.join(" ")}` : ""}>
  <AlertTitle>${title}</AlertTitle>
  <AlertDescription>${description}</AlertDescription>
</Alert>`;
  },
};
