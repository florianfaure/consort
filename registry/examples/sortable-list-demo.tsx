"use client";

import * as React from "react";
import { Archive, Folder, Inbox, Layers, User, Users } from "@neume-icons/react";
import {
  SortableHandle,
  SortableItem,
  SortableList,
} from "@/registry/consort/components/sortable-list";
import { Switch } from "@/registry/consort/components/switch";

const SECTIONS = [
  { id: "inbox", label: "Inbox", icon: <Inbox size={16} />, shown: true },
  { id: "mine", label: "My issues", icon: <User size={16} />, shown: true },
  { id: "projects", label: "Projects", icon: <Folder size={16} />, shown: true },
  { id: "views", label: "Views", icon: <Layers size={16} />, shown: false },
  { id: "teams", label: "Teams", icon: <Users size={16} />, shown: true },
  { id: "archive", label: "Archive", icon: <Archive size={16} />, shown: false },
];

/** A sidebar's sections, to order by their handles and show or hide with their switches. */
export function SortableListDemo() {
  const [sections, setSections] = React.useState(SECTIONS);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <p className="text-sm font-medium text-consort-fg">Sidebar</p>
      <SortableList
        aria-label="Sidebar sections"
        value={sections}
        onValueChange={setSections}
        getItemId={(section) => section.id}
      >
        {sections.map((section) => (
          <SortableItem key={section.id} id={section.id} label={section.label}>
            <SortableHandle />
            <span className="text-consort-fg-muted">{section.icon}</span>
            <span className={section.shown ? "" : "text-consort-fg-muted"}>{section.label}</span>
            <Switch
              size="sm"
              aria-label={`Show ${section.label}`}
              checked={section.shown}
              onCheckedChange={(shown) =>
                setSections((all) =>
                  all.map((each) => (each.id === section.id ? { ...each, shown } : each)),
                )
              }
              className="ms-auto"
            />
          </SortableItem>
        ))}
      </SortableList>
    </div>
  );
}
