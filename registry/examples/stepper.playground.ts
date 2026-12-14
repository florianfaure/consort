import type { Playground } from "@/registry/examples/types";

export const stepperPlayground: Playground = {
  knobs: [
    {
      key: "orientation",
      label: "Orientation",
      options: [
        { value: "horizontal", label: "Horizontal" },
        { value: "vertical", label: "Vertical" },
      ],
    },
  ],
  defaults: { orientation: "horizontal" },
  code(state) {
    const orientation = state.orientation === "vertical" ? `\n  orientation="vertical"` : "";
    const step = (title: string, description: string) =>
      `<Step title="${title}" description="${description}" />`;
    return `import { Step, Stepper } from "@/components/stepper";

const [step, setStep] = React.useState(1);

<Stepper
  aria-label="Checkout"
  value={step}
  onValueChange={setStep}${orientation}
>
  ${step("Account", "Your email")}
  ${step("Shipping", "Where it goes")}
  ${step("Payment", "Card or transfer")}
  ${step("Review", "Check and order")}
</Stepper>`;
  },
};
