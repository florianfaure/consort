import type { Playground } from "@/registry/examples/types";

export const hoverCardPlayground: Playground = {
  knobs: [
    {
      key: "side",
      label: "Side",
      options: [
        { value: "bottom", label: "Bottom" },
        { value: "top", label: "Top" },
      ],
    },
  ],
  defaults: { side: "bottom" },
  code(state) {
    const side = state.side === "bottom" ? "" : ` side="${state.side}"`;
    return `import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/hover-card";

<HoverCard>
  <HoverCardTrigger href="/mira">@mira</HoverCardTrigger>
  <HoverCardContent${side}>{profile}</HoverCardContent>
</HoverCard>`;
  },
};
