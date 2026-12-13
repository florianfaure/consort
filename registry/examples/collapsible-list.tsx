"use client";

import { useState } from "react";
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@/registry/consort/components/collapsible";

const CHANGES = [
  "Add the Collapsible",
  "Add the Tag Input",
  "Draw menu and tooltip shortcuts with the Kbd",
  "Add the File Upload",
  "Add the Table",
  "Add the Field",
  "Add the Card",
];

/** How many changes show before the list is opened. */
const SHOWN = 3;

function Change({ children }: { children: string }) {
  return <li className="py-2 text-sm text-consort-fg">{children}</li>;
}

export default function CollapsibleList() {
  const [open, setOpen] = useState(false);
  const hidden = CHANGES.length - SHOWN;

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="w-80 max-w-full">
      <ul className="w-full divide-y divide-consort-border">
        {CHANGES.slice(0, SHOWN).map((change) => (
          <Change key={change}>{change}</Change>
        ))}
      </ul>
      <CollapsiblePanel className="pt-0">
        <ul className="divide-y divide-consort-border border-t border-consort-border">
          {CHANGES.slice(SHOWN).map((change) => (
            <Change key={change}>{change}</Change>
          ))}
        </ul>
      </CollapsiblePanel>
      <CollapsibleTrigger className="-ml-3 mt-1">
        {open ? "Show less" : `Show ${hidden} more`}
      </CollapsibleTrigger>
    </Collapsible>
  );
}
