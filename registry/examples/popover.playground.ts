import type { Playground } from "@/registry/examples/types";

export const popoverPlayground: Playground = {
  knobs: [
    {
      key: "side",
      label: "Side",
      options: [
        { value: "bottom", label: "Bottom" },
        { value: "top", label: "Top" },
        { value: "left", label: "Left" },
        { value: "right", label: "Right" },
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
  defaults: { side: "bottom", align: "center" },
  code(state) {
    const props = [
      state.side === "bottom" ? null : `side="${state.side}"`,
      state.align === "center" ? null : `align="${state.align}"`,
    ].filter(Boolean);
    const content = props.length ? `<PopoverContent ${props.join(" ")}>` : "<PopoverContent>";
    return `import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/popover";
import { Input } from "@/components/input";
import { Button } from "@/components/ui/button";

<Popover>
  <PopoverTrigger render={<Button iconStart={<Share />} />}>Share</PopoverTrigger>
  ${content}
    <PopoverTitle>Share this page</PopoverTitle>
    <PopoverDescription>Anyone with the link can view it.</PopoverDescription>
    <Input
      aria-label="Link"
      defaultValue="https://example.com/s/7f3k"
      readOnly
      copyable
      className="mt-4"
    />
  </PopoverContent>
</Popover>`;
  },
};
