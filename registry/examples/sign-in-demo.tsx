"use client";

import * as React from "react";
import { SignIn } from "@/registry/consort/blocks/sign-in";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** A pretend server: any code works, except 000000. Signed in, it starts over after a moment. */
export function SignInDemo() {
  const [round, setRound] = React.useState(0);
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <SignIn
        key={round}
        onSendCode={() => wait(900)}
        onVerify={async (_email, code) => {
          await wait(1200);
          if (code === "000000") throw new Error("That code doesn't match. Try another one.");
        }}
        onProvider={() => {}}
        onSignedIn={() => window.setTimeout(() => setRound((count) => count + 1), 3000)}
      />
      <p className="text-xs text-consort-fg-muted">Any code works here, except 000000.</p>
    </div>
  );
}
