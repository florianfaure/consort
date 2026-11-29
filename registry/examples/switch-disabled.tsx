"use client";

import { Switch } from "@/registry/consort/components/switch";

export default function SwitchDisabled() {
  return (
    <div className="flex flex-col gap-4">
      <Switch disabled>Sync over cellular</Switch>
      <Switch disabled defaultChecked>
        Managed by your organization
      </Switch>
    </div>
  );
}
