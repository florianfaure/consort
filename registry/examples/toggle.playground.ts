import type { Playground } from "@/registry/examples/types";

export const togglePlayground: Playground = {
  knobs: [
    {
      key: "content",
      label: "Content",
      options: [
        { value: "icon", label: "Icon" },
        { value: "words", label: "Words" },
      ],
    },
    {
      key: "size",
      label: "Size",
      options: [
        { value: "md", label: "Medium" },
        { value: "sm", label: "Small" },
      ],
    },
    {
      key: "variant",
      label: "Variant",
      options: [
        { value: "muted", label: "Muted" },
        { value: "inverse", label: "Inverse" },
      ],
    },
  ],
  defaults: { content: "icon", size: "md", variant: "muted" },
  code(state) {
    const extra = [
      state.size === "sm" ? `size="sm"` : null,
      state.variant === "inverse" ? `variant="inverse"` : null,
    ].filter(Boolean);
    const attrs = extra.length ? ` ${extra.join(" ")}` : "";
    if (state.content === "words") {
      return `import { Pin, PinSolid } from "@neume-icons/react";
import { Toggle } from "@/components/toggle";

<Toggle${attrs} iconStart={<Pin />} pressedIcon={<PinSolid />}>
  Pin
</Toggle>`;
    }
    return `import { Star, StarSolid } from "@neume-icons/react";
import { Toggle } from "@/components/toggle";

<Toggle${attrs} icon={<Star />} pressedIcon={<StarSolid />} label="Star" shortcut="S" />`;
  },
};
