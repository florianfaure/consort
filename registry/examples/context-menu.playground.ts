import type { Playground } from "@/registry/examples/types";

export const contextMenuPlayground: Playground = {
  knobs: [
    {
      key: "items",
      label: "Items",
      options: [
        { value: "actions", label: "Actions" },
        { value: "options", label: "Options" },
      ],
    },
  ],
  defaults: { items: "actions" },
  code(state) {
    if (state.items === "options") {
      return `import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/context-menu";

<ContextMenu>
  <ContextMenuTrigger className="…">Right-click or long-press here</ContextMenuTrigger>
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
</ContextMenu>`;
    }
    return `import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/context-menu";

<ContextMenu>
  <ContextMenuTrigger className="…">Right-click or long-press here</ContextMenuTrigger>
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
      </ContextMenuSubContent>
    </ContextMenuSub>
    <ContextMenuSeparator />
    <ContextMenuItem variant="destructive">
      <Trash size={16} /> Delete <ContextMenuShortcut>⌘⌫</ContextMenuShortcut>
    </ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>`;
  },
};
