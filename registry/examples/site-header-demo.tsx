import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/registry/consort/components/navigation-menu";
import { SiteHeader } from "@/registry/consort/components/site-header";
import { Button } from "@/registry/consort/ui/button";
import { Skeleton } from "@/registry/consort/ui/skeleton";

export function SiteHeaderDemo() {
  return (
    // In a page it sticks to the top of the window; here, to the top of the frame.
    <div className="h-80 w-full max-w-xl overflow-y-auto rounded-consort-lg border border-consort-border bg-consort-bg">
      <SiteHeader>
        <span className="font-consort-accent text-base text-consort-fg">Consort</span>
        <NavigationMenu className="me-auto max-sm:hidden">
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuLink href="#site-header-demo">Docs</NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink href="#site-header-demo">Components</NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink href="#site-header-demo">Blog</NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
        <Button variant="primary" size="sm" className="ms-auto">
          Get started
        </Button>
      </SiteHeader>
      <div id="site-header-demo" className="flex flex-col gap-4 p-6">
        <p className="text-sm text-consort-fg-muted">Scroll down, then up a little.</p>
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="flex flex-col gap-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        ))}
      </div>
    </div>
  );
}
