"use client";

import * as React from "react";
import {
  Archive,
  Copy,
  ExternalLink,
  Link,
  Mail,
  MessageSquare,
  Pencil,
  Share,
  Trash,
} from "@neume-icons/react";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/registry/consort/components/context-menu";
import type { PlaygroundState } from "@/registry/examples/types";

const AREA =
  "flex h-44 w-80 max-w-full items-center justify-center rounded-consort-lg border border-dashed border-consort-border-strong text-sm text-consort-fg-muted transition-colors duration-150 data-popup-open:border-consort-fg data-popup-open:text-consort-fg";

export function ContextMenuDemo({ state }: { state: PlaygroundState }) {
  const [grid, setGrid] = React.useState(true);
  const [rulers, setRulers] = React.useState(false);
  const [snap, setSnap] = React.useState(true);
  const [zoom, setZoom] = React.useState("100");

  return (
    <ContextMenu key={state.items}>
      <ContextMenuTrigger className={AREA}>Right-click or long-press here</ContextMenuTrigger>
      {state.items === "options" ? (
        <ContextMenuContent>
          <ContextMenuGroup>
            <ContextMenuLabel>View</ContextMenuLabel>
            <ContextMenuCheckboxItem checked={grid} onCheckedChange={setGrid}>
              Show grid
            </ContextMenuCheckboxItem>
            <ContextMenuCheckboxItem checked={rulers} onCheckedChange={setRulers}>
              Show rulers
            </ContextMenuCheckboxItem>
            <ContextMenuCheckboxItem checked={snap} onCheckedChange={setSnap}>
              Snap to grid
            </ContextMenuCheckboxItem>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          <ContextMenuRadioGroup value={zoom} onValueChange={setZoom}>
            <ContextMenuLabel>Zoom</ContextMenuLabel>
            <ContextMenuRadioItem value="50">50%</ContextMenuRadioItem>
            <ContextMenuRadioItem value="100">100%</ContextMenuRadioItem>
            <ContextMenuRadioItem value="200">200%</ContextMenuRadioItem>
          </ContextMenuRadioGroup>
        </ContextMenuContent>
      ) : (
        <ContextMenuContent>
          <ContextMenuItem icon={<ExternalLink />}>Open</ContextMenuItem>
          <ContextMenuItem icon={<Pencil />} shortcut="⌘R">
            Rename
          </ContextMenuItem>
          <ContextMenuItem icon={<Copy />} shortcut="⌘D">
            Duplicate
          </ContextMenuItem>
          <ContextMenuSub>
            <ContextMenuSubTrigger icon={<Share />}>Share</ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuItem icon={<Link />}>Copy link</ContextMenuItem>
              <ContextMenuItem icon={<Mail />}>Email</ContextMenuItem>
              <ContextMenuItem icon={<MessageSquare />}>Message</ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
          <ContextMenuSeparator />
          <ContextMenuItem icon={<Archive />}>Archive</ContextMenuItem>
          <ContextMenuItem variant="destructive" icon={<Trash />} shortcut="⌘⌫">
            Delete
          </ContextMenuItem>
        </ContextMenuContent>
      )}
    </ContextMenu>
  );
}
