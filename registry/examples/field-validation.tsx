"use client";

import * as React from "react";
import { Form } from "@base-ui/react/form";
import { Check } from "@neume-icons/react";
import { Input } from "@/registry/consort/components/input";
import { Button } from "@/registry/consort/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/registry/consort/ui/card";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/registry/consort/ui/field";

/**
 * A sign-up that checks itself with the browser's own rules (`required`, `type`, `minLength`),
 * each failure with words of its own. Nothing shows until the first try; then each field checks
 * itself again as it changes, and the first one in error takes the focus.
 */
export default function FieldValidation() {
  const [created, setCreated] = React.useState(false);
  return (
    <Card render={<section />} aria-labelledby="field-validation-title" className="w-80 max-w-full">
      <CardHeader>
        <CardTitle id="field-validation-title">Create your account</CardTitle>
        <CardDescription>It takes a minute, and it&apos;s free.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form className="flex flex-col gap-4" onFormSubmit={() => setCreated(true)}>
          <Field name="email">
            <FieldLabel>Email</FieldLabel>
            <Input type="email" required placeholder="you@example.com" />
            <FieldError match="valueMissing">Enter your email.</FieldError>
            <FieldError match="typeMismatch">Enter an email, like ada@example.com.</FieldError>
          </Field>
          <Field name="password">
            <FieldLabel>Password</FieldLabel>
            <Input type="password" required minLength={8} autoComplete="new-password" />
            <FieldDescription>At least 8 characters.</FieldDescription>
            <FieldError match="valueMissing">Choose a password.</FieldError>
            <FieldError match="tooShort">Add a few characters: 8 at least.</FieldError>
          </Field>
          <Button
            type="submit"
            variant="primary"
            iconStart={created ? <Check /> : undefined}
            className="mt-1"
          >
            {created ? "Account created" : "Create account"}
          </Button>
        </Form>
      </CardContent>
    </Card>
  );
}
