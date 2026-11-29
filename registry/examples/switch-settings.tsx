"use client";

import { Switch } from "@/registry/consort/components/switch";

const SETTINGS = [
  {
    id: "mentions",
    title: "Mentions",
    description: "When someone mentions you in a comment.",
    on: true,
  },
  {
    id: "digest",
    title: "Weekly digest",
    description: "A summary of the week, every Monday.",
    on: false,
  },
  {
    id: "releases",
    title: "Product updates",
    description: "New features and improvements.",
    on: true,
  },
];

export default function SwitchSettings() {
  return (
    <div className="w-80 max-w-full divide-y divide-consort-border">
      {SETTINGS.map((setting) => (
        <Switch
          key={setting.id}
          defaultChecked={setting.on}
          aria-describedby={`${setting.id}-description`}
          className="w-full flex-row-reverse justify-between py-3"
        >
          <span className="flex flex-col gap-0.5">
            <span>{setting.title}</span>
            <span id={`${setting.id}-description`} className="text-xs text-consort-fg-subtle">
              {setting.description}
            </span>
          </span>
        </Switch>
      ))}
    </div>
  );
}
