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
        <DropdownMenuItem><Link /> Copy link</DropdownMenuItem>
        <DropdownMenuItem><Mail /> Email</DropdownMenuItem>
        <DropdownMenuItem><MessageSquare /> Message</DropdownMenuItem>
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
</DropdownMenu>`;
  },
};
