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
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/context-menu";

<ContextMenu>
  <ContextMenuTrigger className="…">Right-click or long-press here</ContextMenuTrigger>
  <ContextMenuContent>
    <ContextMenuItem icon={<ExternalLink />}>Open</ContextMenuItem>
    <ContextMenuItem icon={<Pencil />} shortcut="⌘R">Rename</ContextMenuItem>
    <ContextMenuItem icon={<Copy />} shortcut="⌘D">Duplicate</ContextMenuItem>
    <ContextMenuSub>
      <ContextMenuSubTrigger icon={<Share />}>Share</ContextMenuSubTrigger>
      <ContextMenuSubContent>
        <ContextMenuItem icon={<Link />}>Copy link</ContextMenuItem>
        <ContextMenuItem icon={<Mail />}>Email</ContextMenuItem>
      </ContextMenuSubContent>
    </ContextMenuSub>
    <ContextMenuSeparator />
    <ContextMenuItem variant="destructive" icon={<Trash />} shortcut="⌘⌫">Delete</ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>`;
  },
};
