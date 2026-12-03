"use client";

import * as React from "react";
import { ChevronDown } from "@neume-icons/react";
import { Button } from "@/registry/consort/ui/button";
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

export default function DropdownMenuOptions() {
  const [panels, setPanels] = React.useState({ toolbar: true, sidebar: true, minimap: false });
  const [density, setDensity] = React.useState("comfortable");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button iconEnd={<ChevronDown />} className="data-popup-open:bg-consort-border" />}
      >
        View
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
