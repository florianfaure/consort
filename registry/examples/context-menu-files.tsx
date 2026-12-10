"use client";

import {
  Download,
  ExternalLink,
  FileImage,
  FileText,
  FileZip,
  Pencil,
  Trash,
} from "@neume-icons/react";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/registry/consort/components/context-menu";

const FILES = [
  { name: "Brief.pdf", size: "240 KB", icon: FileText },
  { name: "Cover.png", size: "1.8 MB", icon: FileImage },
  { name: "Sources.zip", size: "12 MB", icon: FileZip },
];

/** Each row of a list opens its own menu, and stays tinted while it is open. */
export default function ContextMenuFiles() {
  return (
    <ul className="flex w-80 max-w-full flex-col">
      {FILES.map(({ name, size, icon: Icon }) => (
        <li key={name}>
          <ContextMenu>
            <ContextMenuTrigger className="flex h-11 items-center gap-3 rounded-consort-md px-3 text-sm transition-colors duration-150 data-popup-open:bg-consort-bg-muted">
              <Icon size={16} className="shrink-0 text-consort-fg-subtle" />
              <span className="flex-1 truncate text-consort-fg">{name}</span>
              <span className="font-consort-accent text-xs text-consort-fg-subtle">{size}</span>
            </ContextMenuTrigger>
            <ContextMenuContent>
              <ContextMenuItem>
                <ExternalLink size={16} /> Open
              </ContextMenuItem>
              <ContextMenuItem>
                <Download size={16} /> Download
              </ContextMenuItem>
              <ContextMenuItem>
                <Pencil size={16} /> Rename
              </ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem variant="destructive">
                <Trash size={16} /> Delete
              </ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
        </li>
      ))}
    </ul>
  );
}
