"use client";

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/registry/consort/components/navigation-menu";

const COMPONENTS = [
  {
    href: "/docs/button",
    title: "Button",
    text: "Pixels under the pointer, and a press that sinks it.",
  },
  { href: "/docs/tabs", title: "Tabs", text: "An underline that travels like a drop." },
  { href: "/docs/dialog", title: "Dialog", text: "A window that rises in over a dimmed page." },
  { href: "/docs/toast", title: "Toast", text: "Short news that stacks in a corner." },
];

const GUIDES = [
  {
    href: "/docs/installation",
    title: "Installation",
    text: "Add the registry, then a component.",
  },
  { href: "/docs/theming", title: "Theming", text: "The variables Consort reads." },
  { href: "/docs/introduction", title: "Introduction", text: "The few ideas it is built on." },
];

export function NavigationMenuDemo() {
  return (
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Components</NavigationMenuTrigger>
          <NavigationMenuContent className="grid w-[30rem] max-w-[calc(100vw-2rem)] grid-cols-1 sm:grid-cols-2">
            {COMPONENTS.map((item) => (
              <NavigationMenuLink key={item.href} href={item.href}>
                <span className="font-medium">{item.title}</span>
                <span className="text-consort-fg-muted">{item.text}</span>
              </NavigationMenuLink>
            ))}
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Guides</NavigationMenuTrigger>
          <NavigationMenuContent className="grid w-72">
            {GUIDES.map((item) => (
              <NavigationMenuLink key={item.href} href={item.href}>
                <span className="font-medium">{item.title}</span>
                <span className="text-consort-fg-muted">{item.text}</span>
              </NavigationMenuLink>
            ))}
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="/docs/navigation-menu" active>
            Docs
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}
