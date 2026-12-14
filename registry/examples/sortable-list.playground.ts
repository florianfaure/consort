import type { Playground } from "@/registry/examples/types";

export const sortableListPlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import { SortableHandle, SortableItem, SortableList } from "@/components/sortable-list";

const [sections, setSections] = React.useState(initialSections);

<SortableList
  aria-label="Sidebar sections"
  value={sections}
  onValueChange={setSections}
  getItemId={(section) => section.id}
>
  {sections.map((section) => (
    <SortableItem key={section.id} id={section.id} label={section.label}>
      <SortableHandle />
      {section.label}
    </SortableItem>
  ))}
</SortableList>`;
  },
};
