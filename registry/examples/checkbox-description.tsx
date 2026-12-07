"use client";

import { Checkbox } from "@/registry/consort/components/checkbox";

export default function CheckboxDescription() {
  return (
    <Checkbox aria-describedby="checkbox-terms-description" className="w-80 max-w-full">
      <span className="flex flex-col gap-0.5">
        <span>Accept the terms</span>
        <span id="checkbox-terms-description" className="text-xs text-consort-fg-subtle">
          You agree to the terms of service and the privacy policy. You can leave at any time.
        </span>
      </span>
    </Checkbox>
  );
}
