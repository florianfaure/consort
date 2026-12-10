"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/consort/components/select";
import { Textarea } from "@/registry/consort/components/textarea";
import { Field, FieldDescription, FieldLabel } from "@/registry/consort/ui/field";

const ROLES = [
  { value: "viewer", label: "Viewer" },
  { value: "editor", label: "Editor" },
  { value: "admin", label: "Admin" },
];

/** The same field around other controls: a Select and a Textarea. */
export default function FieldControls() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-5">
      <Field>
        <FieldLabel>Role</FieldLabel>
        <Select items={ROLES} defaultValue="editor">
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ROLES.map((role) => (
              <SelectItem key={role.value} value={role.value}>
                {role.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FieldDescription>
          Editors can change projects; only admins can delete them.
        </FieldDescription>
      </Field>
      <Field>
        <FieldLabel>Bio</FieldLabel>
        <Textarea placeholder="A few words about you" maxLength={160} />
        <FieldDescription>Shown on your profile, beside your name.</FieldDescription>
      </Field>
    </div>
  );
}
