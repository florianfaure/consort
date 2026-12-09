"use client";

import { Book, Code, Rocket, Users } from "@neume-icons/react";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/registry/consort/components/navigation-menu";

const PRODUCT = [
  { icon: Code, title: "Components", text: "Installed as source, ready to change." },
  { icon: Rocket, title: "Changelog", text: "What shipped this week." },
];

const RESOURCES = [
  { icon: Book, title: "Guides", text: "From the first install to theming." },
  { icon: Users, title: "Community", text: "Questions, ideas and show and tell." },
];

function Panel({ items }: { items: typeof PRODUCT }) {
  return (
    <NavigationMenuContent className="grid w-80">
      {items.map(({ icon: Icon, title, text }) => (
        <NavigationMenuLink key={title} href="#" className="flex-row items-start gap-3">
          <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-consort-md bg-consort-bg-muted text-consort-fg [&_svg]:size-4">
            <Icon />
          </span>
          <span className="flex flex-col gap-0.5">
            <span className="font-medium">{title}</span>
            <span className="text-consort-fg-muted">{text}</span>
          </span>
        </NavigationMenuLink>
      ))}
    </NavigationMenuContent>
  );
}

/** Each link with an icon in a tile, and a line under its title. */
export default function NavigationMenuIcons() {
  return (
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Product</NavigationMenuTrigger>
          <Panel items={PRODUCT} />
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Resources</NavigationMenuTrigger>
          <Panel items={RESOURCES} />
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#">Pricing</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}
