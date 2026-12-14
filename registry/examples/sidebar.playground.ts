import type { Playground } from "@/registry/examples/types";

export const sidebarPlayground: Playground = {
  knobs: [
    {
      key: "state",
      label: "State",
      options: [
        { value: "expanded", label: "Expanded" },
        { value: "collapsed", label: "Collapsed" },
      ],
    },
  ],
  defaults: { state: "expanded" },
  code(state) {
    const collapsed = state.state === "collapsed" ? " defaultCollapsed" : "";
    return `import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/sidebar";

<SidebarProvider${collapsed}>
  <Sidebar>
    <SidebarHeader>
      <SidebarTrigger />
    </SidebarHeader>
    <SidebarContent>
      <SidebarGroup>
        <SidebarItem href="/" icon={<Home />}>Home</SidebarItem>
        <SidebarItem href="/inbox" icon={<Inbox />} badge={3} active>Inbox</SidebarItem>
      </SidebarGroup>
      <SidebarGroup label="Workspace">
        <SidebarItem href="/projects" icon={<Folder />} badge={12}>Projects</SidebarItem>
        <SidebarItem href="/calendar" icon={<Calendar />}>Calendar</SidebarItem>
      </SidebarGroup>
    </SidebarContent>
    <SidebarFooter>
      <SidebarGroup>
        <SidebarItem href="/settings" icon={<Settings />}>Settings</SidebarItem>
      </SidebarGroup>
    </SidebarFooter>
  </Sidebar>
  <main className="min-w-0 flex-1">…</main>
</SidebarProvider>`;
  },
};
