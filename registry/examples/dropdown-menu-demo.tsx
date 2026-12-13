"use client";

import {
  Archive,
  ChevronDown,
  Copy,
  Link,
  Mail,
  MessageSquare,
  Pencil,
  Share,
  Trash,
} from "@neume-icons/react";
import { Button } from "@/registry/consort/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  type DropdownMenuContentProps,
} from "@/registry/consort/components/dropdown-menu";
import type { PlaygroundState } from "@/registry/examples/types";

export function DropdownMenuDemo({ state }: { state: PlaygroundState }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button iconEnd={<ChevronDown />} />}>
        Options
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side={state.side as DropdownMenuContentProps["side"]}
        align={state.align as DropdownMenuContentProps["align"]}
      >
        <DropdownMenuItem icon={<Pencil />} shortcut="⌘R">
          Rename
        </DropdownMenuItem>
        <DropdownMenuItem icon={<Copy />} shortcut="⌘D">
          Duplicate
        </DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger icon={<Share />}>Share</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem icon={<Link />}>Copy link</DropdownMenuItem>
            <DropdownMenuItem icon={<Mail />}>Email</DropdownMenuItem>
            <DropdownMenuItem icon={<MessageSquare />}>Message</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem icon={<Archive />}>Archive</DropdownMenuItem>
        <DropdownMenuItem variant="destructive" icon={<Trash />} shortcut="⌘⌫">
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
