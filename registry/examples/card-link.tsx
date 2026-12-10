import { ArrowUpRight } from "@neume-icons/react";
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/registry/consort/ui/card";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

const LINKS = [
  {
    href: "#installation",
    title: "Installation",
    description: "Add a component to your project with one command.",
  },
  {
    href: "#theming",
    title: "Theming",
    description: "Change the colours, the radii and the fonts in one place.",
  },
];

/**
 * Cards that lead somewhere. The title is the link, and its ::after covers the whole card, so the
 * card is one target that reads as its title alone. Under the pointer the card lights pixels and
 * rises, a step lighter in dark mode where a shadow barely shows; the link's focus ring goes round
 * the card.
 */
export default function CardLink() {
  return (
    <div className="flex flex-wrap justify-center gap-4">
      {LINKS.map((link) => (
        <Card
          key={link.href}
          className={
            "relative isolate w-64 transition-[box-shadow,background-color] duration-200 ease-consort-out " +
            "hover:shadow-[0_0_0_1px_var(--consort-border),var(--consort-shadow-md)] dark:hover:bg-consort-bg-subtle " +
            "outline-2 outline-offset-2 outline-transparent has-[a:focus-visible]:outline-consort-ring"
          }
        >
          <PixelGlow strength={0.11} />
          <CardHeader>
            <CardTitle>
              <a
                href={link.href}
                className="outline-none after:absolute after:inset-0 after:rounded-consort-lg"
              >
                {link.title}
              </a>
            </CardTitle>
            <CardDescription>{link.description}</CardDescription>
            <CardAction>
              <ArrowUpRight size={16} aria-hidden className="text-consort-fg-subtle" />
            </CardAction>
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}
