"use client";

import { Monitor, Moon, Sun } from "@neume-icons/react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  type SelectTriggerProps,
} from "@/registry/consort/components/select";
import type { PlaygroundState } from "@/registry/examples/types";

const themes = [
  {
    value: "system",
    label: (
      <>
        <Monitor />
        System
      </>
    ),
  },
  {
    value: "light",
    label: (
      <>
        <Sun />
        Light
      </>
    ),
  },
  {
    value: "dark",
    label: (
      <>
        <Moon />
        Dark
      </>
    ),
  },
];

export function SelectDemo({ state }: { state: PlaygroundState }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="select-demo-theme" className="text-sm font-medium text-consort-fg">
        Theme
      </label>
      <Select items={themes} defaultValue="system">
        <SelectTrigger id="select-demo-theme" size={state.size as SelectTriggerProps["size"]}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {themes.map((theme) => (
            <SelectItem key={theme.value} value={theme.value}>
              {theme.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
