"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/consort/components/tabs";

const ACTIVITY = [
  { who: "Maya", what: "merged", target: "Segmented Control", when: "2 h" },
  { who: "Jon", what: "commented on", target: "Switch", when: "5 h" },
  { who: "Ava", what: "opened", target: "Tabs", when: "1 d" },
  { who: "Leo", what: "reviewed", target: "Theme", when: "2 d" },
];

export function TabsDemo() {
  return (
    <Tabs defaultValue="overview" className="w-full max-w-md">
      <TabsList aria-label="Project">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="activity">Activity</TabsTrigger>
        <TabsTrigger value="settings">Settings</TabsTrigger>
      </TabsList>
      <TabsContent value="overview" className="flex flex-col gap-2 text-sm/6 text-consort-fg-muted">
        <p className="text-consort-fg">Consort</p>
        <p>Open-source React components with motion, polish and taste.</p>
      </TabsContent>
      <TabsContent value="activity">
        <ul className="flex flex-col divide-y divide-consort-border text-sm">
          {ACTIVITY.map((item) => (
            <li key={item.who} className="flex items-baseline justify-between gap-4 py-2.5">
              <span className="text-consort-fg-muted">
                <span className="text-consort-fg">{item.who}</span> {item.what} {item.target}
              </span>
              <span className="text-xs text-consort-fg-subtle">{item.when}</span>
            </li>
          ))}
        </ul>
      </TabsContent>
      <TabsContent value="settings" className="flex flex-col gap-3 text-sm">
        <label className="flex flex-col gap-1.5">
          <span className="text-consort-fg">Name</span>
          <input
            defaultValue="Consort"
            className="h-9 rounded-consort-sm bg-consort-bg-muted px-3 text-consort-fg outline-2 outline-transparent focus-visible:outline-consort-ring"
          />
        </label>
      </TabsContent>
    </Tabs>
  );
}
