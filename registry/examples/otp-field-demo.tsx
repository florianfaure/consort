"use client";

import * as React from "react";
import { OTPField } from "@/registry/consort/components/otp-field";
import type { PlaygroundState } from "@/registry/examples/types";

/** How long the pretend server takes to check the code. */
const CHECK_MS = 1600;

export function OTPFieldDemo({ state }: { state: PlaygroundState }) {
  const length = state.length === "4" ? 4 : 6;
  const mask = state.mask === "on";
  return <Demo key={`${length}-${mask}`} length={length} mask={mask} result={state.result} />;
}

/** Any complete code gets the result picked in the playground, after a moment. */
function Demo({ length, mask, result }: { length: number; mask: boolean; result: string }) {
  const [status, setStatus] = React.useState<"valid" | "invalid">();
  const timer = React.useRef<number>(undefined);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <OTPField
      length={length}
      mask={mask}
      status={status}
      onValueChange={(next) => {
        if (next.length < length) {
          window.clearTimeout(timer.current);
          setStatus(undefined);
        }
      }}
      onValueComplete={() => {
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(
          () => setStatus(result === "invalid" ? "invalid" : "valid"),
          CHECK_MS,
        );
      }}
    />
  );
}
