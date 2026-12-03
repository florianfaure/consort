"use client";

import * as React from "react";
import { ChevronDown } from "@neume-icons/react";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/registry/consort/components/dropdown-menu";

const TRIGGER =
  "inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-consort-bg-muted pr-3 pl-4 text-sm font-medium text-consort-fg transition-colors hover:bg-consort-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-consort-ring data-popup-open:bg-consort-border [&_svg]:size-4 [&_svg]:text-consort-fg-subtle";

export default function DropdownMenuOptions() {
  const [panels, setPanels] = React.useState({ toolbar: true, sidebar: true, minimap: false });
  const [density, setDensity] = React.useState("comfortable");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={TRIGGER}>
        View <ChevronDown />
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Panels</DropdownMenuLabel>
          <DropdownMenuCheckboxItem
            checked={panels.toolbar}
            onCheckedChange={(toolbar) => setPanels({ ...panels, toolbar })}
          >
            Toolbar
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem
            checked={panels.sidebar}
            onCheckedChange={(sidebar) => setPanels({ ...panels, sidebar })}
          >
            Sidebar
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem
            checked={panels.minimap}
            onCheckedChange={(minimap) => setPanels({ ...panels, minimap })}
          >
            Minimap
          </DropdownMenuCheckboxItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value={density} onValueChange={setDensity}>
          <DropdownMenuLabel>Density</DropdownMenuLabel>
          <DropdownMenuRadioItem value="compact">Compact</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="comfortable">Comfortable</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="spacious">Spacious</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
