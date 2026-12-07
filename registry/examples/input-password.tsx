"use client";

import { Input } from "@/registry/consort/components/input";

export default function InputPassword() {
  return (
    <div className="flex w-72 flex-col gap-2">
      <label htmlFor="input-password" className="text-sm font-medium text-consort-fg">
        Password
      </label>
      <Input id="input-password" type="password" autoComplete="current-password" />
    </div>
  );
}
