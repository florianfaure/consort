"use client";

import * as React from "react";
import {
  Book,
  FilePlus,
  FolderPlus,
  Home,
  Link,
  Moon,
  Palette,
  Search,
  Settings,
  UserPlus,
} from "@neume-icons/react";
import { Kbd } from "@/registry/consort/ui/kbd";
import {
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
} from "@/registry/consort/components/command-menu";
import type { PlaygroundState } from "@/registry/examples/types";

type Command = {
  value: string;
  label: string;
  icon: React.ReactNode;
  shortcut?: string[];
};
type Group = { value: string; items: Command[] };

const groups: Group[] = [
  {
    value: "Pages",
    items: [
      { value: "home", label: "Home", icon: <Home /> },
      { value: "docs", label: "Documentation", icon: <Book /> },
      { value: "theming", label: "Theming", icon: <Palette /> },
      { value: "settings", label: "Settings", icon: <Settings />, shortcut: ["⌘", ","] },
    ],
  },
  {
    value: "Actions",
    items: [
      { value: "new-file", label: "New file", icon: <FilePlus />, shortcut: ["⌘", "N"] },
      { value: "new-folder", label: "New folder", icon: <FolderPlus />, shortcut: ["⇧", "⌘", "N"] },
      { value: "invite", label: "Invite people", icon: <UserPlus /> },
      { value: "copy-link", label: "Copy link", icon: <Link />, shortcut: ["⌘", "L"] },
      { value: "dark-mode", label: "Switch to dark mode", icon: <Moon />, shortcut: ["⌘", "D"] },
    ],
  },
];

const flat = groups.flatMap((group) => group.items);

/** ⌘ on a Mac, Ctrl elsewhere. The server renders ⌘, and the client corrects it. */
function useModKey() {
  return React.useSyncExternalStore(
    () => () => {},
    () => (/Mac|iPhone|iPad/.test(navigator.userAgent) ? "⌘" : "Ctrl"),
    () => "⌘",
  );
}

export function CommandMenuDemo({ state }: { state: PlaygroundState }) {
  const mod = useModKey();
  const [last, setLast] = React.useState<string | null>(null);
  const item = (command: Command) => (
    <CommandMenuItem
      key={command.value}
      value={command}
      icon={command.icon}
      shortcut={command.shortcut}
      onClick={() => setLast(command.label)}
    >
      {command.label}
    </CommandMenuItem>
  );

  return (
    <div className="flex w-72 max-w-full flex-col items-center gap-3">
      <CommandMenu items={state.layout === "flat" ? flat : groups} shortcut="k">
        <CommandMenuTrigger className="relative isolate flex h-10 w-full cursor-consort-pointer items-center gap-2 rounded-consort-lg border border-consort-border bg-consort-bg pr-2 pl-3 text-sm text-consort-fg-muted outline-none transition-[border-color,box-shadow] duration-200 ease-consort-out hover:border-consort-border-strong/50 focus-visible:border-consort-border-strong focus-visible:ring-3 focus-visible:ring-consort-ring/10 [&>svg]:size-4 [&>svg]:text-consort-fg-subtle">
          <Search size={16} />
          <span className="flex-1 text-left">Search…</span>
          <Kbd>{mod}</Kbd>
          <Kbd>K</Kbd>
        </CommandMenuTrigger>
        <CommandMenuContent>
          <CommandMenuInput placeholder="Search pages and actions…" />
          <CommandMenuEmpty>Nothing found.</CommandMenuEmpty>
          <CommandMenuList>
            {state.layout === "flat"
              ? item
              : (group: Group) => (
                  <CommandMenuGroup key={group.value} items={group.items}>
                    <CommandMenuLabel>{group.value}</CommandMenuLabel>
                    <CommandMenuCollection>{item}</CommandMenuCollection>
                  </CommandMenuGroup>
                )}
          </CommandMenuList>
          <CommandMenuFooter>
            <span>
              <Kbd>↵</Kbd>Run
            </span>
            <span>
              <Kbd>↑</Kbd>
              <Kbd>↓</Kbd>Move
            </span>
          </CommandMenuFooter>
        </CommandMenuContent>
      </CommandMenu>
      <p className="h-5 text-sm text-consort-fg-muted" aria-live="polite">
        {last ? `Ran “${last}”` : null}
      </p>
    </div>
  );
}
