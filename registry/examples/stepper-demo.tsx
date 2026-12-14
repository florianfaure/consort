"use client";

import * as React from "react";
import { Button } from "@/registry/consort/ui/button";
import { Step, Stepper } from "@/registry/consort/components/stepper";
import type { PlaygroundState } from "@/registry/examples/types";

const STEPS = [
  { title: "Account", description: "Your email" },
  { title: "Shipping", description: "Where it goes" },
  { title: "Payment", description: "Card or transfer" },
  { title: "Review", description: "Check and order" },
];

export function StepperDemo({ state }: { state: PlaygroundState }) {
  const [step, setStep] = React.useState(1);
  const vertical = state.orientation === "vertical";
  const done = step >= STEPS.length;
  return (
    <div
      className={
        vertical ? "flex w-full max-w-80 flex-col gap-6" : "flex w-full max-w-xl flex-col gap-8"
      }
    >
      <Stepper
        aria-label="Checkout"
        value={step}
        onValueChange={setStep}
        orientation={vertical ? "vertical" : "horizontal"}
      >
        {STEPS.map((item) => (
          <Step key={item.title} title={item.title} description={item.description} />
        ))}
      </Stepper>
      <div className="flex items-center justify-end gap-2">
        {done ? (
          <Button variant="secondary" onClick={() => setStep(0)}>
            Start again
          </Button>
        ) : (
          <>
            <Button variant="ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>
              Back
            </Button>
            <Button onClick={() => setStep(step + 1)}>
              {step === STEPS.length - 1 ? "Place order" : "Continue"}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
