"use client";

import * as React from "react";
import { SubscribeForm } from "@/registry/consort/components/subscribe-form";
import { Button } from "@/registry/consort/ui/button";

export function SubscribeFormDemo() {
  const [round, setRound] = React.useState(0);
  const [done, setDone] = React.useState(false);
  return (
    <div className="flex w-full max-w-md flex-col items-start gap-3">
      <SubscribeForm
        key={round}
        submitLabel="Join"
        onSubscribe={async (email) => {
          await new Promise((resolve) => setTimeout(resolve, 900));
          if (email.startsWith("taken@")) throw new Error("This address is already on the list.");
          setDone(true);
        }}
      />
      <p className="text-xs text-consort-fg-muted">
        Release notes, once a month. Try taken@example.com to see an error.
      </p>
      {done && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setDone(false);
            setRound((r) => r + 1);
          }}
        >
          Reset
        </Button>
      )}
    </div>
  );
}
