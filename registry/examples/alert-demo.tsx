"use client";

import * as React from "react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  type AlertProps,
} from "@/registry/consort/components/alert";
import { Button } from "@/registry/consort/ui/button";
import type { PlaygroundState } from "@/registry/examples/types";

type Tone = NonNullable<AlertProps["tone"]>;

const MESSAGES: Record<Tone, { title: string; description: string }> = {
  neutral: {
    title: "Scheduled maintenance",
    description: "The dashboard will be read-only on Sunday, from 2 to 4 am UTC.",
  },
  positive: {
    title: "Payment received",
    description: "Invoice INV-0142 is paid. A receipt is on its way to your inbox.",
  },
  warning: {
    title: "Your trial ends in 3 days",
    description: "Add a payment method to keep your projects and their history.",
  },
  negative: {
    title: "Deploy failed",
    description: "The build stopped at step 3 of 5: a test in checkout.spec.ts failed.",
  },
};

export function AlertDemo({ state }: { state: PlaygroundState }) {
  const tone = state.tone as Tone;
  const [round, setRound] = React.useState(0);
  const [dismissed, setDismissed] = React.useState(false);
  const message = MESSAGES[tone];
  return (
    <div className="flex w-full max-w-md flex-col items-center">
      {dismissed ? (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setDismissed(false);
            setRound(round + 1);
          }}
        >
          Show again
        </Button>
      ) : (
        <Alert
          key={round}
          tone={tone}
          variant={state.variant as AlertProps["variant"]}
          onDismiss={state.dismiss === "on" ? () => setDismissed(true) : undefined}
          className="w-full"
        >
          <AlertTitle>{message.title}</AlertTitle>
          <AlertDescription>{message.description}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}
