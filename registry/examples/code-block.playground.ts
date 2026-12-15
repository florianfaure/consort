import type { Playground } from "@/registry/examples/types";

export const codeBlockPlayground: Playground = {
  knobs: [
    {
      key: "header",
      label: "Title",
      options: [
        { value: "title", label: "With" },
        { value: "none", label: "Without" },
      ],
    },
    {
      key: "numbers",
      label: "Line numbers",
      options: [
        { value: "off", label: "Off" },
        { value: "on", label: "On" },
      ],
    },
  ],
  defaults: { header: "title", numbers: "off" },
  code(state) {
    const props = [
      "code={code}",
      `lang="tsx"`,
      state.header === "none" ? null : `title="save.tsx"`,
      "highlightLines={[6]}",
      state.numbers === "on" ? "lineNumbers" : null,
    ].filter(Boolean);
    return `import { CodeBlock } from "@/components/code-block";

<CodeBlock ${props.join(" ")} />`;
  },
};
