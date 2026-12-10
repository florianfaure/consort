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
  DropdownMenuShortcut,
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
        <DropdownMenuItem>
          <Pencil size={16} /> Rename <DropdownMenuShortcut>⌘R</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Copy size={16} /> Duplicate <DropdownMenuShortcut>⌘D</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <Share size={16} /> Share
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>
              <Link size={16} /> Copy link
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Mail size={16} /> Email
            </DropdownMenuItem>
            <DropdownMenuItem>
              <MessageSquare size={16} /> Message
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <Archive size={16} /> Archive
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive">
          <Trash size={16} /> Delete <DropdownMenuShortcut>⌘⌫</DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
