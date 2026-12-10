"use client";

import { Bell, BellSolid, Bookmark, BookmarkSolid, Heart, HeartSolid } from "@neume-icons/react";
import { Toggle } from "@/registry/consort/components/toggle";
import { Avatar } from "@/registry/consort/ui/avatar";

/** A post with the toggles people leave on it: each icon fills as it is pressed. */
export default function TogglePost() {
  return (
    <article className="flex w-80 flex-col gap-3 rounded-consort-xl border border-consort-border bg-consort-bg p-4">
      <header className="flex items-center gap-2.5">
        <Avatar name="Maya Chen" size="sm" />
        <div className="flex min-w-0 flex-col">
          <span className="text-sm font-medium text-consort-fg">Maya Chen</span>
          <span className="text-xs text-consort-fg-subtle">2 hours ago</span>
        </div>
      </header>
      <p className="text-sm text-pretty text-consort-fg-muted">
        The new onboarding is live: three steps instead of seven, and the first project is ready
        before you finish reading this.
      </p>
      <footer className="-mx-1.5 flex items-center gap-1">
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
      </footer>
    </article>
  );
}
