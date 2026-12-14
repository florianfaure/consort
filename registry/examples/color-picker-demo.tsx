"use client";

import * as React from "react";
import { ColorPicker } from "@/registry/consort/components/color-picker";
import type { PlaygroundState } from "@/registry/examples/types";

/** An accent colour for a workspace, shown on a tag as it changes. */
export function ColorPickerDemo({ state }: { state: PlaygroundState }) {
  const [color, setColor] = React.useState("#3e63dd");
  return (
    <div className="flex flex-col items-start gap-3">
      <span id="color-picker-demo-label" className="text-sm font-medium text-consort-fg">
        Workspace colour
      </span>
      <ColorPicker
        aria-labelledby="color-picker-demo-label"
        value={color}
        onValueChange={setColor}
        swatches={state.swatches === "none" ? [] : undefined}
      />
      <span className="flex items-center gap-2 text-sm text-consort-fg-muted">
        <span
          aria-hidden
          style={{ backgroundColor: color }}
          className="size-2.5 rounded-full transition-[background-color] duration-200"
        />
        Design team
      </span>
    </div>
  );
}
