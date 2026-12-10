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
  ContextMenuShortcut,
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
          <ContextMenuItem>
            <ExternalLink size={16} /> Open
          </ContextMenuItem>
          <ContextMenuItem>
            <Pencil size={16} /> Rename <ContextMenuShortcut>⌘R</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem>
            <Copy size={16} /> Duplicate <ContextMenuShortcut>⌘D</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuSub>
            <ContextMenuSubTrigger>
              <Share size={16} /> Share
            </ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuItem>
                <Link size={16} /> Copy link
              </ContextMenuItem>
              <ContextMenuItem>
                <Mail size={16} /> Email
              </ContextMenuItem>
              <ContextMenuItem>
                <MessageSquare size={16} /> Message
              </ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
          <ContextMenuSeparator />
          <ContextMenuItem>
            <Archive size={16} /> Archive
          </ContextMenuItem>
          <ContextMenuItem variant="destructive">
            <Trash size={16} /> Delete <ContextMenuShortcut>⌘⌫</ContextMenuShortcut>
          </ContextMenuItem>
        </ContextMenuContent>
      )}
    </ContextMenu>
  );
}
