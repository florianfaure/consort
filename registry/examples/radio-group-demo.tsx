"use client";

import { Radio, RadioGroup } from "@/registry/consort/components/radio-group";
import type { PlaygroundState } from "@/registry/examples/types";

export function RadioGroupDemo({ state }: { state: PlaygroundState }) {
  return (
    <div className="flex flex-col gap-3">
      <p id="radio-demo-title" className="text-sm font-medium text-consort-fg">
        Theme
      </p>
      <RadioGroup
        aria-labelledby="radio-demo-title"
        defaultValue="system"
        disabled={state.state === "disabled"}
      >
        <Radio value="system">System</Radio>
        <Radio value="light">Light</Radio>
        <Radio value="dark">Dark</Radio>
      </RadioGroup>
    </div>
  );
}
