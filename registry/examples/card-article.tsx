import { Avatar } from "@/registry/consort/ui/avatar";
import { Badge } from "@/registry/consort/ui/badge";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardMedia,
  CardTitle,
} from "@/registry/consort/ui/card";

/** A post: its cover edge to edge, a badge for its kind, and who wrote it. */
export default function CardArticle() {
  return (
    <Card render={<article />} aria-labelledby="card-article-title" className="w-80 max-w-full">
      <CardMedia className="aspect-video">
        <img src="/covers/dune.svg" alt="Pixel dunes under a pale sun" />
      </CardMedia>
      <CardHeader>
        <CardTitle id="card-article-title">Designing for desert light</CardTitle>
        <CardDescription>
          How a palette of five sands carried a whole interface, from the map to the checkout.
        </CardDescription>
        <CardAction>
          <Badge>Guide</Badge>
        </CardAction>
      </CardHeader>
      <CardFooter className="gap-2.5">
        <Avatar src="/avatars/elena.svg" name="Elena Ruiz" size="md" />
        <span className="flex min-w-0 flex-col text-sm">
          <span className="font-medium text-consort-fg">Elena Ruiz</span>
          <span className="text-xs text-consort-fg-subtle">March 4, 6 min read</span>
        </span>
      </CardFooter>
    </Card>
  );
}
