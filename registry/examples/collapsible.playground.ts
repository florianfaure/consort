import type { Playground } from "@/registry/examples/types";

export const collapsiblePlayground: Playground = {
  knobs: [
    {
      key: "start",
      label: "Start",
      options: [
        { value: "closed", label: "Closed" },
        { value: "open", label: "Open" },
      ],
    },
  ],
  defaults: { start: "closed" },
  code(state) {
    const root = state.start === "open" ? "<Collapsible defaultOpen>" : "<Collapsible>";
    return `import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@/components/collapsible";
import { Switch } from "@/components/switch";

${root}
  <CollapsibleTrigger>Advanced options</CollapsibleTrigger>
  <CollapsiblePanel className="px-3">
    <Switch size="sm" defaultChecked>Keep drafts</Switch>
    <Switch size="sm">Read receipts</Switch>
  </CollapsiblePanel>
</Collapsible>`;
  },
};
