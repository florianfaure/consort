"use client";

import { Switch, type SwitchProps } from "@/registry/consort/components/switch";
import type { PlaygroundState } from "@/registry/examples/types";

export function SwitchDemo({ state }: { state: PlaygroundState }) {
  return (
    <Switch defaultChecked size={state.size as SwitchProps["size"]}>
      Wi-Fi
    </Switch>
  );
}
