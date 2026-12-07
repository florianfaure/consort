"use client";

import { Textarea } from "@/registry/consort/components/textarea";
import type { PlaygroundState } from "@/registry/examples/types";

export function TextareaDemo({ state }: { state: PlaygroundState }) {
  return (
    <div className="flex w-80 max-w-full flex-col gap-2">
      <label htmlFor="textarea-demo" className="text-sm font-medium text-consort-fg">
        Feedback
      </label>
      <Textarea
        // A fresh field when the button changes, so the copy button has something to copy.
        key={state.button}
        id="textarea-demo"
        placeholder="What could we do better?"
        defaultValue={state.button === "copy" ? "The export button is hard to find." : undefined}
        maxLength={state.limit === "280" ? 280 : undefined}
        clearable={state.button === "clear"}
        copyable={state.button === "copy"}
        resizable={state.resize === "on"}
        aria-invalid={state.state === "invalid" || undefined}
        disabled={state.state === "disabled"}
      />
    </div>
  );
}
