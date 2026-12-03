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
      <DropdownMenuTrigger
        render={<Button iconEnd={<ChevronDown />} className="data-popup-open:bg-consort-border" />}
      >
        Options
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side={state.side as DropdownMenuContentProps["side"]}
        align={state.align as DropdownMenuContentProps["align"]}
      >
        <DropdownMenuItem>
          <Pencil /> Rename <DropdownMenuShortcut>⌘R</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Copy /> Duplicate <DropdownMenuShortcut>⌘D</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <Share /> Share
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>
              <Link /> Copy link
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Mail /> Email
            </DropdownMenuItem>
            <DropdownMenuItem>
              <MessageSquare /> Message
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <Archive /> Archive
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive">
          <Trash /> Delete <DropdownMenuShortcut>⌘⌫</DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
