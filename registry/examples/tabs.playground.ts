import type { Playground } from "@/registry/examples/types";

export const tabsPlayground: Playground = {
  knobs: [],
  defaults: {},
  code: () => `import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/tabs";

<Tabs defaultValue="overview">
  <TabsList aria-label="Project">
    <TabsTrigger value="overview">Overview</TabsTrigger>
    <TabsTrigger value="activity">Activity</TabsTrigger>
    <TabsTrigger value="settings">Settings</TabsTrigger>
  </TabsList>
  <TabsContent value="overview">…</TabsContent>
  <TabsContent value="activity">…</TabsContent>
  <TabsContent value="settings">…</TabsContent>
</Tabs>`,
};
