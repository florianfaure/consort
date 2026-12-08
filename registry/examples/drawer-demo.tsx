"use client";

import { Bell } from "@neume-icons/react";
import { Button } from "@/registry/consort/ui/button";
import { Switch } from "@/registry/consort/components/switch";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerTitle,
  DrawerTrigger,
} from "@/registry/consort/components/drawer";
import type { PlaygroundState } from "@/registry/examples/types";

const SETTINGS = [
  { id: "mentions", title: "Mentions", description: "When someone mentions you.", on: true },
  { id: "replies", title: "Replies", description: "When someone answers your comment.", on: true },
  { id: "digest", title: "Weekly digest", description: "A summary, every Monday.", on: false },
  { id: "releases", title: "Product updates", description: "New features.", on: false },
];

export function DrawerDemo({ state }: { state: PlaygroundState }) {
  return (
    <Drawer side={state.side as "right" | "left" | "bottom"} modal={state.modal !== "beside"}>
      <DrawerTrigger render={<Button iconStart={<Bell />} />}>Notifications</DrawerTrigger>
      <DrawerContent>
        <DrawerTitle>Notifications</DrawerTitle>
        <DrawerDescription>Choose what reaches you by email.</DrawerDescription>
        <div className="mt-4 divide-y divide-consort-border">
          {SETTINGS.map((setting) => (
            <Switch
              key={setting.id}
              defaultChecked={setting.on}
              aria-describedby={`drawer-${setting.id}`}
              className="w-full flex-row-reverse justify-between py-3"
            >
              <span className="flex flex-col gap-0.5">
                <span>{setting.title}</span>
                <span id={`drawer-${setting.id}`} className="text-xs text-consort-fg-subtle">
                  {setting.description}
                </span>
              </span>
            </Switch>
          ))}
        </div>
        <DrawerFooter>
          <DrawerClose render={<Button variant="primary" />}>Done</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
