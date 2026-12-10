"use client";

import {
  Alert,
  AlertActions,
  AlertDescription,
  AlertTitle,
} from "@/registry/consort/components/alert";
import { Button } from "@/registry/consort/ui/button";

/** A warning with what to do about it: one primary action, and a way to put it off. */
export default function AlertActionsExample() {
  return (
    <Alert tone="warning" className="w-full max-w-md">
      <AlertTitle>Your trial ends in 3 days</AlertTitle>
      <AlertDescription>
        Add a payment method to keep your projects and their history. Nothing is charged before the
        trial ends.
      </AlertDescription>
      <AlertActions>
        <Button variant="primary" size="sm">
          Add payment method
        </Button>
        <Button variant="ghost" size="sm">
          Remind me later
        </Button>
      </AlertActions>
    </Alert>
  );
}
