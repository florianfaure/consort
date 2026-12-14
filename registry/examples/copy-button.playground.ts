import type { Playground } from "@/registry/examples/types";

export const copyButtonPlayground: Playground = {
  knobs: [
    {
      key: "style",
      label: "Style",
      options: [
        { value: "icon", label: "Icon" },
        { value: "words", label: "Words" },
      ],
    },
  ],
  defaults: { style: "icon" },
  code(state) {
    if (state.style === "words") {
      return `import { CopyButton } from "@/components/copy-button";

<CopyButton value={inviteLink} variant="secondary" size="sm">
  Copy link
</CopyButton>`;
    }
    return `import { CopyButton } from "@/components/copy-button";

<CopyButton value="npx shadcn@latest add @consort/copy-button" label="Copy the command" size="sm" />`;
  },
};
