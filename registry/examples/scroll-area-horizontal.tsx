import { ScrollArea } from "@/registry/consort/components/scroll-area";

const COMPONENTS = [
  "Accordion",
  "Breadcrumb",
  "Checkbox",
  "Combobox",
  "Dialog",
  "Drawer",
  "Input",
  "Pagination",
  "Popover",
  "Select",
  "Slider",
  "Tabs",
];

/** A row of tiles wider than its box: it scrolls sideways, and its ends fade. */
export default function ScrollAreaHorizontal() {
  return (
    <ScrollArea className="w-[28rem] max-w-full rounded-consort-lg border border-consort-border">
      <ul className="flex w-max gap-3 p-4">
        {COMPONENTS.map((name) => (
          <li
            key={name}
            className="flex h-24 w-36 shrink-0 items-end rounded-consort-md bg-consort-bg-muted p-3 text-sm font-medium text-consort-fg"
          >
            {name}
          </li>
        ))}
      </ul>
    </ScrollArea>
  );
}
