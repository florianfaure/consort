"use client";

import * as React from "react";
import { Check } from "@neume-icons/react";
import { Button } from "@/registry/consort/ui/button";
import { Spinner } from "@/registry/consort/ui/spinner";

type Status = "idle" | "saving" | "saved";

/**
 * A button that saves: while it waits, a spinner stands before its words, which say what is
 * happening. It keeps the focus, and a second press does nothing until it is done.
 */
export default function SpinnerButton() {
  const [status, setStatus] = React.useState<Status>("idle");
  const timer = React.useRef<number>(undefined);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);

  const save = () => {
    if (status === "saving") return;
    setStatus("saving");
    timer.current = window.setTimeout(() => {
      setStatus("saved");
      timer.current = window.setTimeout(() => setStatus("idle"), 1600);
    }, 1600);
  };

  return (
    <Button
      variant="primary"
      aria-busy={status === "saving"}
      // The spinner is hidden from assistive tech: the words say it.
      iconStart={
        status === "saving" ? <Spinner aria-hidden /> : status === "saved" ? <Check /> : undefined
      }
      onClick={save}
      className="min-w-36"
    >
      {status === "saving" ? "Saving…" : status === "saved" ? "Saved" : "Save changes"}
    </Button>
  );
}
