"use client";

import * as React from "react";
import { playSound, SOUNDS, type SoundName } from "@/registry/consort/lib/sounds";
import { Button } from "@/registry/consort/ui/button";

const LABELS: Record<SoundName, string> = {
  tap: "Tap",
  toggleOn: "Toggle on",
  toggleOff: "Toggle off",
  tick: "Tick",
  pickUp: "Pick up",
  drop: "Drop",
  open: "Open",
  close: "Close",
  success: "Success",
  error: "Error",
  scratch: "Scratch",
};

/** Every sound, one button each: press one to hear it. */
export function SoundsDemo() {
  const [last, setLast] = React.useState<SoundName | null>(null);
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {(Object.keys(LABELS) as SoundName[]).map((name) => (
          <Button
            key={name}
            sound={false}
            onClick={() => {
              playSound(name, { force: true });
              setLast(name);
            }}
          >
            {LABELS[name]}
          </Button>
        ))}
      </div>
      <p aria-live="polite" className="h-5 text-sm text-consort-fg-muted">
        {last ? SOUNDS[last] : "Press one to hear it."}
      </p>
    </div>
  );
}
