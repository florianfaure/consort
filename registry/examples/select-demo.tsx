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
import { Field, FieldLabel } from "@/registry/consort/ui/field";
import type { PlaygroundState } from "@/registry/examples/types";

const themes = [
  {
    value: "system",
    label: (
      <>
        <Monitor size={16} />
        System
      </>
    ),
  },
  {
    value: "light",
    label: (
      <>
        <Sun size={16} />
        Light
      </>
    ),
  },
  {
    value: "dark",
    label: (
      <>
        <Moon size={16} />
        Dark
      </>
    ),
  },
];

export function SelectDemo({ state }: { state: PlaygroundState }) {
  return (
    <Field>
      <FieldLabel>Theme</FieldLabel>
      <Select items={themes} defaultValue="system">
        <SelectTrigger size={state.size as SelectTriggerProps["size"]}>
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
    </Field>
  );
}
