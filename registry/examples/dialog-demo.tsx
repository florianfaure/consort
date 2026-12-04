"use client";

import { Keyboard, Trash } from "@neume-icons/react";
import { Button } from "@/registry/consort/ui/button";
import { Kbd } from "@/registry/consort/ui/kbd";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@/registry/consort/components/dialog";
import type { PlaygroundState } from "@/registry/examples/types";

const SHORTCUTS = [
  { label: "Search", keys: ["⌘", "K"] },
  { label: "New file", keys: ["⌘", "N"] },
  { label: "Command palette", keys: ["⇧", "⌘", "P"] },
  { label: "Close", keys: ["Esc"] },
];

export function DialogDemo({ state }: { state: PlaygroundState }) {
  if (state.kind === "alert") {
    return (
      <Dialog alert>
        <DialogTrigger render={<Button iconStart={<Trash />} />}>Delete project</DialogTrigger>
        <DialogContent>
          <DialogTitle>Delete this project?</DialogTitle>
          <DialogDescription>
            Its files, history and settings go with it, for everyone on the team. This can’t be
            undone.
          </DialogDescription>
          <DialogFooter>
            <DialogClose render={<Button />}>Cancel</DialogClose>
            <DialogClose render={<Button variant="destructive" />}>Delete</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog>
      <DialogTrigger render={<Button iconStart={<Keyboard />} />}>Keyboard shortcuts</DialogTrigger>
      <DialogContent>
        <DialogTitle>Keyboard shortcuts</DialogTitle>
        <DialogDescription>Work faster without leaving the keyboard.</DialogDescription>
        <dl className="mt-6 grid gap-3">
          {SHORTCUTS.map(({ label, keys }) => (
            <div key={label} className="flex items-center justify-between gap-4">
              <dt>{label}</dt>
              <dd className="flex gap-1">
                {keys.map((key) => (
                  <Kbd key={key}>{key}</Kbd>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </DialogContent>
    </Dialog>
  );
}
