"use client";

import * as React from "react";
import { Search } from "@neume-icons/react";
import { Input } from "@/registry/consort/components/input";
import { Kbd } from "@/registry/consort/ui/kbd";

export default function InputSearch() {
  const [query, setQuery] = React.useState("");

  return (
    <Input
      type="search"
      aria-label="Search the docs"
      placeholder="Search the docs"
      value={query}
      onValueChange={setQuery}
      clearable
      iconStart={<Search />}
      // The shortcut makes room for the cross once there is a query.
      iconEnd={query ? undefined : <Kbd>⌘K</Kbd>}
      className="w-72"
    />
  );
}
