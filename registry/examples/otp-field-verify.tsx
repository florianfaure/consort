"use client";

import * as React from "react";
import { OTPField } from "@/registry/consort/components/otp-field";

const CODE = "123456";

/** How long the pretend server takes to check the code. */
const CHECK_MS = 1600;

const MESSAGES = {
  idle: { text: `Enter the code we sent you. Try ${CODE}.`, tone: "text-consort-fg-muted" },
  checking: { text: "Checking the code…", tone: "text-consort-fg-muted" },
  valid: { text: "Verified.", tone: "text-consort-positive" },
  invalid: { text: "That code didn't work. Try again.", tone: "text-consort-fg-negative" },
};

/** A code checked as soon as it is complete: the right one is accepted, a wrong one refused. */
export default function OTPFieldVerify() {
  const [value, setValue] = React.useState("");
  const [state, setState] = React.useState<keyof typeof MESSAGES>("idle");
  const timer = React.useRef<number>(undefined);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <div className="flex flex-col items-center gap-3">
      <OTPField
        value={value}
        onValueChange={(next) => {
          setValue(next);
          if (next.length < CODE.length) {
            window.clearTimeout(timer.current);
            setState("idle");
          }
        }}
        onValueComplete={(next) => {
          setState("checking");
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(
            () => setState(next === CODE ? "valid" : "invalid"),
            CHECK_MS,
          );
        }}
        status={state === "valid" || state === "invalid" ? state : undefined}
      />
      <p role="status" className={`text-sm ${MESSAGES[state].tone}`}>
        {MESSAGES[state].text}
      </p>
    </div>
  );
}
