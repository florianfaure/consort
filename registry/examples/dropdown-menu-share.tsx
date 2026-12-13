"use client";

import * as React from "react";
import {
  ArrowUpRight,
  ChevronDown,
  Eye,
  Globe,
  Link,
  Lock,
  Pencil,
  UserPlus,
} from "@neume-icons/react";
import { Button } from "@/registry/consort/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuLinkItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/registry/consort/components/dropdown-menu";

/**
 * Every part an item can take: an icon, a description under the label, an icon at the end, and
 * a shortcut. The chosen access is set in the stronger weight.
 */
export default function DropdownMenuShare() {
  const [access, setAccess] = React.useState("view");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button iconEnd={<ChevronDown />} />}>Share</DropdownMenuTrigger>
      <DropdownMenuContent className="w-72">
        <DropdownMenuItem icon={<Link />} shortcut="⌘L">
          Copy link
        </DropdownMenuItem>
        <DropdownMenuItem icon={<UserPlus />} description="They get an email with the link.">
          Invite people
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value={access} onValueChange={setAccess}>
          <DropdownMenuLabel>Anyone with the link</DropdownMenuLabel>
          <DropdownMenuRadioItem value="none" icon={<Lock />} description="Only people invited.">
            No access
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem
            value="view"
            icon={<Eye />}
            description="They can read and comment."
          >
            Can view
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem
            value="edit"
            icon={<Pencil />}
            description="They can change anything."
          >
            Can edit
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLinkItem
            href="https://example.com"
            target="_blank"
            icon={<Globe />}
            iconEnd={<ArrowUpRight />}
          >
            Publish to the web
          </DropdownMenuLinkItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
