import type { Playground } from "@/registry/examples/types";

export const peekPlayground: Playground = {
  knobs: [
    {
      key: "content",
      label: "Content",
      options: [
        { value: "definition", label: "Definition" },
        { value: "photo", label: "Photo" },
      ],
    },
    {
      key: "icon",
      label: "Icon",
      options: [
        { value: "without", label: "Without" },
        { value: "with", label: "With" },
      ],
    },
  ],
  defaults: { content: "definition", icon: "without" },
  code(state) {
    const photo = state.content === "photo";
    const icon = photo ? "TentSolid" : "FlaskSolid";
    const word = photo ? "bivouac" : "dithering";
    const withIcon = state.icon === "with";
    const trigger = withIcon
      ? `<PeekTrigger>
    <${icon} size={16} />
    ${word}
  </PeekTrigger>`
      : `<PeekTrigger>${word}</PeekTrigger>`;
    const content = photo
      ? `<PeekContent bare>
    <Photo src="/mountains.jpg" alt="Blue mountains, one behind the other" />
  </PeekContent>`
      : `<PeekContent>
    <p>Mixing dots of two colours so finely that the eye sees the one in between.</p>
  </PeekContent>`;
    const iconImport = withIcon ? `import { ${icon} } from "@neume-icons/react";\n` : "";
    return `${iconImport}import { Peek, PeekContent, PeekTrigger } from "@/components/peek";

<Peek>
  ${trigger}
  ${content}
</Peek>`;
  },
};
