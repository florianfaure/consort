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

const TRIGGER =
  "inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-consort-bg-muted pr-3 pl-4 text-sm font-medium text-consort-fg transition-colors hover:bg-consort-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-consort-ring data-popup-open:bg-consort-border [&_svg]:size-4 [&_svg]:text-consort-fg-subtle";

export function DropdownMenuDemo({ state }: { state: PlaygroundState }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={TRIGGER}>
        Options <ChevronDown />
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
