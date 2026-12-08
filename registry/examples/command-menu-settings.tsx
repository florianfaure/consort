"use client";

import * as React from "react";
import { Check, Settings } from "@neume-icons/react";
import { Button } from "@/registry/consort/ui/button";
import {
  CommandMenu,
  CommandMenuContent,
  CommandMenuEmpty,
  CommandMenuInput,
  CommandMenuItem,
  CommandMenuList,
  CommandMenuTrigger,
} from "@/registry/consort/components/command-menu";

type Setting = { value: string; label: string };

const settings: Setting[] = [
  { value: "sounds", label: "Play sounds" },
  { value: "motion", label: "Reduce motion" },
  { value: "compact", label: "Compact layout" },
  { value: "previews", label: "Show link previews" },
  { value: "digest", label: "Weekly email digest" },
];

export default function CommandMenuSettings() {
  const [on, setOn] = React.useState<Set<string>>(() => new Set(["sounds", "previews"]));
  const toggle = (value: string) =>
    setOn((current) => {
      const next = new Set(current);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return next;
    });

  return (
    <CommandMenu items={settings}>
      <CommandMenuTrigger render={<Button iconStart={<Settings />} />}>
        Preferences
      </CommandMenuTrigger>
      <CommandMenuContent aria-label="Preferences">
        <CommandMenuInput placeholder="Search preferences…" aria-label="Search preferences" />
        <CommandMenuEmpty>No preference found.</CommandMenuEmpty>
        <CommandMenuList>
          {(setting: Setting) => (
            <CommandMenuItem
              key={setting.value}
              value={setting}
              aria-checked={on.has(setting.value)}
              onClick={(event) => {
                // A switch, not a destination: the menu stays open for the next one.
                event.preventDefault();
                toggle(setting.value);
              }}
              icon={<Check className={on.has(setting.value) ? "text-consort-fg!" : "opacity-0"} />}
            >
              {setting.label}
            </CommandMenuItem>
          )}
        </CommandMenuList>
      </CommandMenuContent>
    </CommandMenu>
  );
}
