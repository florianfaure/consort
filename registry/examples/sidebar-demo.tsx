"use client";

import * as React from "react";
import {
  Calendar,
  ChartBar,
  Folder,
  Home,
  Inbox,
  Search,
  Settings,
  Users,
} from "@neume-icons/react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/registry/consort/components/sidebar";
import type { PlaygroundState } from "@/registry/examples/types";

const MAIN = [
  { page: "Home", icon: <Home /> },
  { page: "Inbox", icon: <Inbox />, badge: 3 },
  { page: "Search", icon: <Search /> },
];
const WORKSPACE = [
  { page: "Projects", icon: <Folder />, badge: 12 },
  { page: "Calendar", icon: <Calendar /> },
  { page: "Reports", icon: <ChartBar /> },
  { page: "Team", icon: <Users /> },
];

export function SidebarDemo({ state }: { state: PlaygroundState }) {
  const [page, setPage] = React.useState("Inbox");
  const item = ({
    page: name,
    icon,
    badge,
  }: {
    page: string;
    icon: React.ReactNode;
    badge?: number;
  }) => (
    <SidebarItem
      key={name}
      // In your app, a link: `href`, or your router's link through `render`.
      render={<button type="button" />}
      icon={icon}
      badge={badge}
      active={page === name}
      onClick={() => setPage(name)}
    >
      {name}
    </SidebarItem>
  );
  return (
    <SidebarProvider
      // A new sidebar when the knob changes, folded or not.
      key={state.state}
      defaultCollapsed={state.state === "collapsed"}
      className="h-120 min-h-0 w-full max-w-3xl overflow-hidden rounded-consort-xl border border-consort-border bg-consort-bg"
    >
      <Sidebar className="h-full">
        <SidebarHeader>
          <div className="flex h-8 items-center gap-2 ps-1 group-data-collapsed/sidebar:ps-0">
            <span className="grid size-6 shrink-0 place-items-center rounded-consort-sm bg-consort-bg-inverse font-consort-accent text-xs text-consort-fg-inverse group-data-collapsed/sidebar:hidden">
              A
            </span>
            <span className="flex-1 truncate font-medium group-data-collapsed/sidebar:hidden">
              Acme
            </span>
            <SidebarTrigger className="group-data-mobile/sidebar:hidden" />
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>{MAIN.map(item)}</SidebarGroup>
          <SidebarGroup label="Workspace">{WORKSPACE.map(item)}</SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarGroup>{[{ page: "Settings", icon: <Settings /> }].map(item)}</SidebarGroup>
        </SidebarFooter>
      </Sidebar>
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-12 shrink-0 items-center gap-2 border-b border-consort-border px-4">
          {/* On a phone the sidebar leaves the page: its trigger stays here, its icon in line
              with the page's content. */}
          <SidebarTrigger className="-ms-2 md:hidden" />
          <h2 className="text-sm font-medium text-consort-fg">{page}</h2>
        </header>
        <div className="flex flex-col gap-3 p-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="h-14 rounded-consort-md bg-consort-bg-subtle" />
          ))}
        </div>
      </main>
    </SidebarProvider>
  );
}
