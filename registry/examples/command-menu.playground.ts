import type { Playground } from "@/registry/examples/types";

const IMPORTS = `import {
  CommandMenu,
  CommandMenuCollection,
  CommandMenuContent,
  CommandMenuEmpty,
  CommandMenuFooter,
  CommandMenuGroup,
  CommandMenuInput,
  CommandMenuItem,
  CommandMenuLabel,
  CommandMenuList,
  CommandMenuTrigger,
} from "@/components/command-menu";
import { Kbd } from "@/components/ui/kbd";`;

const GROUPS = `const groups = [
  {
    value: "Pages",
    items: [
      { value: "home", label: "Home", icon: <Home /> },
      { value: "docs", label: "Documentation", icon: <Book /> },
      { value: "settings", label: "Settings", icon: <Settings />, shortcut: ["⌘", ","] },
    ],
  },
  {
    value: "Actions",
    items: [
      { value: "new-file", label: "New file", icon: <FilePlus />, shortcut: ["⌘", "N"] },
      { value: "copy-link", label: "Copy link", icon: <Link />, shortcut: ["⌘", "L"] },
    ],
  },
];`;

const FLAT = `const commands = [
  { value: "home", label: "Home", icon: <Home /> },
  { value: "docs", label: "Documentation", icon: <Book /> },
  { value: "new-file", label: "New file", icon: <FilePlus />, shortcut: ["⌘", "N"] },
  { value: "copy-link", label: "Copy link", icon: <Link />, shortcut: ["⌘", "L"] },
];`;

const ITEM = `(command) => (
  <CommandMenuItem
    key={command.value}
    value={command}
    icon={command.icon}
    shortcut={command.shortcut}
    onClick={() => run(command.value)}
  >
    {command.label}
  </CommandMenuItem>
)`;

function indent(text: string, spaces: number) {
  return text
    .split("\n")
    .map((line, index) => (index === 0 ? line : " ".repeat(spaces) + line))
    .join("\n");
}

export const commandMenuPlayground: Playground = {
  knobs: [
    {
      key: "layout",
      label: "Layout",
      options: [
        { value: "groups", label: "Groups" },
        { value: "flat", label: "Flat" },
      ],
    },
  ],
  defaults: { layout: "groups" },
  code(state) {
    const grouped = state.layout !== "flat";
    const list = grouped
      ? `{(group) => (
        <CommandMenuGroup key={group.value} items={group.items}>
          <CommandMenuLabel>{group.value}</CommandMenuLabel>
          <CommandMenuCollection>
            {${indent(ITEM, 12)}}
          </CommandMenuCollection>
        </CommandMenuGroup>
      )}`
      : `{${indent(ITEM, 6)}}`;

    return `${IMPORTS}

${grouped ? GROUPS : FLAT}

<CommandMenu items={${grouped ? "groups" : "commands"}} shortcut="k">
  <CommandMenuTrigger className="flex h-10 w-72 items-center gap-2 rounded-consort-lg border border-consort-border px-3 text-sm text-consort-fg-muted">
    <Search size={16} />
    <span className="flex-1 text-left">Search…</span>
    <Kbd>⌘</Kbd>
    <Kbd>K</Kbd>
  </CommandMenuTrigger>
  <CommandMenuContent>
    <CommandMenuInput placeholder="Search pages and actions…" />
    <CommandMenuEmpty>Nothing found.</CommandMenuEmpty>
    <CommandMenuList>
      ${list}
    </CommandMenuList>
    <CommandMenuFooter>
      <span><Kbd>↵</Kbd>Run</span>
      <span><Kbd>↑</Kbd><Kbd>↓</Kbd>Move</span>
    </CommandMenuFooter>
  </CommandMenuContent>
</CommandMenu>`;
  },
};
