import type { Playground } from "@/registry/examples/types";

export const navigationMenuPlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/navigation-menu";

<NavigationMenu>
  <NavigationMenuList>
    <NavigationMenuItem>
      <NavigationMenuTrigger>Components</NavigationMenuTrigger>
      <NavigationMenuContent className="grid w-[30rem] grid-cols-2">
        <NavigationMenuLink href="/docs/button">
          <span className="font-medium">Button</span>
          <span className="text-consort-fg-muted">Pixels under the pointer.</span>
        </NavigationMenuLink>
        {/* … */}
      </NavigationMenuContent>
    </NavigationMenuItem>
    <NavigationMenuItem>
      <NavigationMenuTrigger>Guides</NavigationMenuTrigger>
      <NavigationMenuContent className="grid w-72">{/* … */}</NavigationMenuContent>
    </NavigationMenuItem>
    <NavigationMenuItem>
      <NavigationMenuLink href="/docs" active>
        Docs
      </NavigationMenuLink>
    </NavigationMenuItem>
  </NavigationMenuList>
</NavigationMenu>`;
  },
};
