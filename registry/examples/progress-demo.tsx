"use client";

import * as React from "react";
import { Progress } from "@/registry/consort/components/progress";
import type { PlaygroundState } from "@/registry/examples/types";

/** An upload that advances by uneven steps, holds once done, then starts again. */
function useUpload(running: boolean) {
  const [round, setRound] = React.useState(0);
  const [value, setValue] = React.useState(8);
  React.useEffect(() => {
    if (!running) return;
    if (value >= 100) {
      const restart = window.setTimeout(() => {
        setValue(0);
        setRound((r) => r + 1);
      }, 2200);
      return () => window.clearTimeout(restart);
    }
    const tick = window.setTimeout(
      () => setValue((v) => Math.min(100, v + 3 + Math.round(Math.random() * 15))),
      500 + Math.random() * 700,
    );
    return () => window.clearTimeout(tick);
  }, [running, value]);
  return { value, round };
}

export function ProgressDemo({ state }: { state: PlaygroundState }) {
  const determinate = state.state !== "indeterminate";
  const { value, round } = useUpload(determinate);
  const name = "Uploading 24 photos";
  return (
    <Progress
      // A fresh bar for each upload, so it starts empty instead of sliding back.
      key={round}
      className="w-72 max-w-full"
      label={state.label === "on" ? name : undefined}
      aria-label={state.label === "on" ? undefined : name}
      value={determinate ? value : null}
    />
  );
}
