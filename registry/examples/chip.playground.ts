import type { Playground } from "@/registry/examples/types";

export const chipPlayground: Playground = {
  knobs: [
    {
      key: "size",
      label: "Size",
      options: [
        { value: "md", label: "Medium" },
        { value: "sm", label: "Small" },
      ],
    },
  ],
  defaults: { size: "md" },
  code(state) {
    const chip = state.size === "md" ? "<Chip>" : `<Chip size="${state.size}">`;
    return `import { Chip, ChipRemove } from "@/components/ui/chip";

const [tags, setTags] = useState(["Design", "Accessibility", "Motion"]);

{tags.map((tag) => (
  ${chip.replace("<Chip", "<Chip key={tag}")}
    <span>{tag}</span>
    <ChipRemove
      label={\`Remove \${tag}\`}
      onClick={() => setTags(tags.filter((t) => t !== tag))}
    />
  </Chip>
))}`;
  },
};
