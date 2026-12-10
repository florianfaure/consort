"use client";

import { Bell, BellSolid, Bookmark, BookmarkSolid, Heart, HeartSolid } from "@neume-icons/react";
import { Toggle } from "@/registry/consort/components/toggle";
import { Avatar } from "@/registry/consort/ui/avatar";
import { Card, CardContent, CardFooter, CardHeader } from "@/registry/consort/ui/card";

/** A post with the toggles people leave on it: each icon fills as it is pressed. */
export default function TogglePost() {
  return (
    <Card render={<article />} className="w-80 max-w-full">
      <CardHeader render={<header />} className="flex items-center gap-2.5">
        <Avatar name="Maya Chen" size="sm" />
        <div className="flex min-w-0 flex-col">
          <span className="text-sm font-medium text-consort-fg">Maya Chen</span>
          <span className="text-xs text-consort-fg-subtle">2 hours ago</span>
        </div>
      </CardHeader>
      <CardContent render={<p />} className="text-pretty text-consort-fg-muted">
        The new onboarding is live: three steps instead of seven, and the first project is ready
        before you finish reading this.
      </CardContent>
      {/* The toggles' own padding lines their icons up with the words above. */}
      <CardFooter render={<footer />} className="gap-1 px-1.5">
        <Toggle size="sm" iconStart={<Heart />} pressedIcon={<HeartSolid />} defaultPressed>
          Like
        </Toggle>
        <Toggle size="sm" iconStart={<Bookmark />} pressedIcon={<BookmarkSolid />}>
          Save
        </Toggle>
        <Toggle
          size="sm"
          icon={<Bell />}
          pressedIcon={<BellSolid />}
          label="Notify me of replies"
          className="ms-auto"
        />
      </CardFooter>
    </Card>
  );
}
