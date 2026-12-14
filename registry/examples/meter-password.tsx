"use client";

import * as React from "react";
import { Meter } from "@/registry/consort/components/meter";
import { Input } from "@/registry/consort/components/input";
import { Field, FieldDescription, FieldLabel } from "@/registry/consort/ui/field";

const STRENGTH = ["Too short", "Weak", "Fair", "Good", "Strong"];
/** Out of the good range only once something is typed: an empty field isn't a weak password. */
const RANGES = { low: 1.5, high: 2.5 };

/** A rough score from 0 to 4: its length, and how many kinds of character it mixes. */
function score(password: string) {
  if (password.length < 8) return password.length === 0 ? 0 : 0.5;
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^a-zA-Z\d]/].filter((kind) =>
    kind.test(password),
  ).length;
  return Math.min(4, 1 + Math.floor(password.length / 12) + Math.max(0, kinds - 2));
}

/** More is better: a weak password turns the meter red, a fair one amber, a good or strong one green. */
export default function MeterPassword() {
  const [password, setPassword] = React.useState("");
  const strength = score(password);
  return (
    <Field className="w-80 max-w-full">
      <FieldLabel>Password</FieldLabel>
      <Input
        type="password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        autoComplete="new-password"
      />
      <Meter
        className="mt-1"
        label="Strength"
        value={strength}
        max={4}
        optimum={4}
        {...(password ? RANGES : {})}
        getAriaValueText={(_, value) => (password ? STRENGTH[Math.floor(value)] : "None")}
      />
      <FieldDescription>At least 8 characters. Mix cases, digits and symbols.</FieldDescription>
    </Field>
  );
}
