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
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/dropdown-menu";
import { Button } from "@/components/ui/button";

<DropdownMenu>
  <DropdownMenuTrigger render={<Button />}>Options</DropdownMenuTrigger>
  ${content}
    <DropdownMenuItem icon={<Pencil />} shortcut="⌘R">Rename</DropdownMenuItem>
    <DropdownMenuItem icon={<Copy />} shortcut="⌘D">Duplicate</DropdownMenuItem>
    <DropdownMenuSub>
      <DropdownMenuSubTrigger icon={<Share />}>Share</DropdownMenuSubTrigger>
      <DropdownMenuSubContent>
        <DropdownMenuItem icon={<Link />}>Copy link</DropdownMenuItem>
        <DropdownMenuItem icon={<Mail />}>Email</DropdownMenuItem>
        <DropdownMenuItem icon={<MessageSquare />}>Message</DropdownMenuItem>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
    <DropdownMenuSeparator />
    <DropdownMenuItem icon={<Archive />}>Archive</DropdownMenuItem>
    <DropdownMenuItem variant="destructive" icon={<Trash />} shortcut="⌘⌫">Delete</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`;
  },
};
