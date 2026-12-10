import type { Playground } from "@/registry/examples/types";

export const dropdownMenuPlayground: Playground = {
  knobs: [
    {
      key: "side",
      label: "Side",
      options: [
        { value: "bottom", label: "Bottom" },
        { value: "top", label: "Top" },
      ],
    },
    {
      key: "align",
      label: "Align",
      options: [
        { value: "start", label: "Start" },
        { value: "center", label: "Center" },
        { value: "end", label: "End" },
      ],
    },
  ],
  defaults: { side: "bottom", align: "start" },
  code(state) {
    const props = [
      state.side === "bottom" ? null : `side="${state.side}"`,
      state.align === "start" ? null : `align="${state.align}"`,
    ].filter(Boolean);
    const content = props.length
      ? `<DropdownMenuContent ${props.join(" ")}>`
      : "<DropdownMenuContent>";
    return `import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/dropdown-menu";
import { Button } from "@/components/ui/button";

<DropdownMenu>
  <DropdownMenuTrigger render={<Button />}>Options</DropdownMenuTrigger>
  ${content}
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
        <DropdownMenuItem><Link size={16} /> Copy link</DropdownMenuItem>
        <DropdownMenuItem><Mail size={16} /> Email</DropdownMenuItem>
        <DropdownMenuItem><MessageSquare size={16} /> Message</DropdownMenuItem>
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
</DropdownMenu>`;
  },
};
