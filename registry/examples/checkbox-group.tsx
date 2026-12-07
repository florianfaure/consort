"use client";

import * as React from "react";
import { Checkbox, CheckboxGroup } from "@/registry/consort/components/checkbox";

const CHANNELS = [
  { value: "mentions", label: "Mentions" },
  { value: "comments", label: "Comments on your posts" },
  { value: "digest", label: "Weekly digest" },
];

export default function CheckboxGroupExample() {
  const [value, setValue] = React.useState(["mentions"]);

  return (
    <div className="flex flex-col gap-3">
      <p id="checkbox-group-title" className="text-sm font-medium text-consort-fg">
        Notifications
      </p>
      <CheckboxGroup
        aria-labelledby="checkbox-group-title"
        value={value}
        onValueChange={setValue}
        allValues={CHANNELS.map((channel) => channel.value)}
      >
        <Checkbox parent>All notifications</Checkbox>
        {CHANNELS.map((channel) => (
          // Indented under the parent, its text lined up with the parent's.
          <Checkbox key={channel.value} value={channel.value} className="pl-6.5">
            {channel.label}
          </Checkbox>
        ))}
      </CheckboxGroup>
    </div>
  );
}
