"use client";

import * as React from "react";
import { Input } from "@/registry/consort/components/input";

/** Lowercase letters, digits and dashes: what a URL takes, as it is typed. */
const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9-]/g, "-");

export default function InputAffix() {
  const [path, setPath] = React.useState("");
  const [subdomain, setSubdomain] = React.useState("");

  return (
    <div className="flex w-80 flex-col gap-5">
      <div className="flex flex-col gap-2">
        <label htmlFor="input-workspace" className="text-sm font-medium text-consort-fg">
          Workspace URL
        </label>
        <Input
          id="input-workspace"
          prefix="example.com/"
          placeholder="your-team"
          value={path}
          onValueChange={(value) => setPath(slugify(value))}
          autoComplete="off"
          spellCheck={false}
        />
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="input-subdomain" className="text-sm font-medium text-consort-fg">
          Subdomain
        </label>
        <Input
          id="input-subdomain"
          suffix=".example.com"
          placeholder="your-team"
          value={subdomain}
          onValueChange={(value) => setSubdomain(slugify(value))}
          autoComplete="off"
          spellCheck={false}
        />
      </div>
    </div>
  );
}
