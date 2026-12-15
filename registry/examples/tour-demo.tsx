"use client";

import * as React from "react";
import { Archive, File as FileIcon, Inbox, Plus, Search } from "@neume-icons/react";
import { Input } from "@/registry/consort/components/input";
import { Tour, type TourStep } from "@/registry/consort/components/tour";
import { Avatar, AvatarGroup } from "@/registry/consort/ui/avatar";
import { Button } from "@/registry/consort/ui/button";
import { Kbd } from "@/registry/consort/ui/kbd";

const FOLDERS = [
  { label: "Inbox", icon: <Inbox /> },
  { label: "Drafts", icon: <FileIcon /> },
  { label: "Archive", icon: <Archive /> },
];

/** A notes app, small, and a tour of it. */
export function TourDemo() {
  const [open, setOpen] = React.useState(false);
  const search = React.useRef<HTMLDivElement>(null);
  const create = React.useRef<HTMLButtonElement>(null);
  const folders = React.useRef<HTMLElement>(null);
  const people = React.useRef<HTMLDivElement>(null);

  const steps: TourStep[] = [
    {
      title: "Welcome to Notes",
      description: "A quick look around: four stops, under a minute.",
    },
    {
      target: search,
      title: "Find anything",
      description: "Search every note by its words, its tags or who wrote it.",
      content: (
        <p className="flex items-center gap-1.5 text-consort-fg-muted">
          From anywhere: <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </p>
      ),
    },
    {
      target: create,
      title: "Start a note",
      description: "A blank page, saved as you type. Drop files on it to attach them.",
    },
    {
      target: folders,
      side: "right",
      title: "Keep them in order",
      description: "Notes land in the Inbox. File them away, or archive what's done.",
    },
    {
      target: people,
      title: "Write together",
      description: "Share a note and see who's in it. Their changes show as they type.",
    },
  ];

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-4">
      <div className="w-full overflow-hidden rounded-consort-lg bg-consort-bg shadow-[0_0_0_1px_var(--consort-border),var(--consort-shadow-sm)]">
        <header className="flex items-center gap-2 border-b border-consort-border p-2">
          <div ref={search} className="min-w-0 flex-1 rounded-consort-md">
            <Input
              size="sm"
              aria-label="Search notes"
              placeholder="Search notes"
              iconStart={<Search />}
              // The field shrinks on a phone, past the native input's own width.
              className="[&_input]:w-0"
            />
          </div>
          <AvatarGroup ref={people} size="sm" aria-label="Shared with" className="rounded-full">
            <Avatar name="Ada Moreau" src="/avatars/ada.svg" />
            <Avatar name="Bruno Lima" src="/avatars/bruno.svg" />
            <Avatar name="Chloé Martin" src="/avatars/chloe.svg" />
          </AvatarGroup>
          <Button ref={create} variant="primary" size="sm" iconStart={<Plus />}>
            New
          </Button>
        </header>
        <div className="flex h-44">
          <nav
            ref={folders}
            aria-label="Folders"
            className="m-2 flex w-32 shrink-0 flex-col gap-0.5 self-start rounded-consort-md"
          >
            {FOLDERS.map((folder) => (
              <Button
                key={folder.label}
                variant="ghost"
                size="sm"
                iconStart={folder.icon}
                className="justify-start"
              >
                {folder.label}
              </Button>
            ))}
          </nav>
          {/* The note itself, drawn as lines of text. */}
          <div
            aria-hidden
            className="flex flex-1 flex-col gap-2.5 border-s border-consort-border p-4"
          >
            <div className="h-3 w-2/5 rounded-full bg-consort-fg/15" />
            <div className="h-2 w-full rounded-full bg-consort-fg/8" />
            <div className="h-2 w-11/12 rounded-full bg-consort-fg/8" />
            <div className="h-2 w-4/5 rounded-full bg-consort-fg/8" />
            <div className="h-2 w-3/5 rounded-full bg-consort-fg/8" />
          </div>
        </div>
      </div>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Take the tour
      </Button>
      <Tour steps={steps} open={open} onOpenChange={setOpen} />
    </div>
  );
}
