"use client";

import { Book, Home, Inbox, Menu, Settings, Users } from "@neume-icons/react";
import { Button } from "@/registry/consort/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "@/registry/consort/components/drawer";

const LINKS = [
  { label: "Home", icon: <Home /> },
  { label: "Inbox", icon: <Inbox /> },
  { label: "Team", icon: <Users /> },
  { label: "Documentation", icon: <Book /> },
  { label: "Settings", icon: <Settings /> },
];

export default function DrawerNavigation() {
  return (
    <Drawer side="left">
      <DrawerTrigger render={<Button variant="ghost" icon={<Menu />} label="Menu" />} />
      <DrawerContent className="w-72">
        <DrawerTitle>Acme</DrawerTitle>
        <nav aria-label="Main" className="-mx-3 mt-4 flex flex-col gap-0.5">
          {LINKS.map(({ label, icon }) => (
            <DrawerClose
              key={label}
              render={<Button variant="ghost" iconStart={icon} className="justify-start" />}
            >
              {label}
            </DrawerClose>
          ))}
        </nav>
      </DrawerContent>
    </Drawer>
  );
}
